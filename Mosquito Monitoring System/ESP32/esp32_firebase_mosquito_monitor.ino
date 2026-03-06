
#include <WiFi.h>
#include <FirebaseESP32.h>
#include <DHT.h>
#include <NTPClient.h>
#include <WiFiUdp.h>

// === Konfigurasi WiFi & Firebase ===
#define WIFI_SSID       "Zota"
#define WIFI_PASSWORD   "hxhxhx71"
#define DATABASE_URL    "https://tugas-akhir-zaman-19c49-default-rtdb.asia-southeast1.firebasedatabase.app"
#define DATABASE_SECRET "xAf0rd4PU0B4ZIxeiiZlZY2s1PZMxr12gHOWbkye"

// === Pin dan Sensor ===
#define SOUND_SENSOR_PIN 32
#define MQ135_SENSOR_PIN 34
#define DHTPIN           4
#define DHTTYPE          DHT11

DHT            dht(DHTPIN, DHTTYPE);
FirebaseData   firebaseData;
FirebaseAuth   auth;
FirebaseConfig config;

WiFiUDP    ntpUDP;
NTPClient  timeClient(ntpUDP, "pool.ntp.org", 25200); // GMT+7

unsigned long lastSend      = 0;
const unsigned long INTERVAL = 60000; // 1 menit

// Nilai referensi dari alat ukur Anda:
const float TEMP_REF = 26.0; // °C
const float HUM_REF  = 74.0; // % RH

// Offset kalibrasi
float tempOffset = 0.0;
float humOffset  = 0.0;

void checkWiFi() {
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.disconnect();
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    int retry = 0;
    while (WiFi.status() != WL_CONNECTED && retry++ < 20) {
      delay(250);
    }
  }
}

String getFormattedWaktu() {
  timeClient.update();
  time_t raw = timeClient.getEpochTime();     // sudah UTC+7
  struct tm *ti = gmtime(&raw);               // gmtime, bukan localtime!
  char buf[40];
  strftime(buf, sizeof(buf),
           "%B %d, %Y at %I:%M:%S %p UTC+7",
           ti);
  return String(buf);
}

String getTimePath() {
  timeClient.update();
  time_t raw = timeClient.getEpochTime();
  struct tm *ti = localtime(&raw);
  char buf[16];
  strftime(buf, sizeof(buf), "%H-%M-%S", ti);
  return String(buf);
}

void kirimDataLengkap(const String &path,
                      const String &deteksi,
                      int suara,
                      float suhu,
                      float kelembaban,
                      int gas) {
  FirebaseJson j;
  j.set("deteksi_nyamuk",     deteksi);
  j.set("sensor_suara",       suara);
  j.set("sensor_suhu",        suhu);
  j.set("sensor_kelembapan",  kelembaban);
  j.set("sensor_gas",         gas);
  j.set("waktu",              getFormattedWaktu());
  Firebase.setJSON(firebaseData, path, j);
  Serial.printf("✅ [%s] %s | Suhu=%.2f°C | RH=%.2f%%\n",
                path.c_str(), deteksi.c_str(), suhu, kelembaban);
}

void setup() {
  Serial.begin(115200);

  // 1) WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");

  // 2) NTP & DHT
  timeClient.begin();
  dht.begin();

  // 3) Firebase
  config.database_url             = DATABASE_URL;
  config.signer.tokens.legacy_token = DATABASE_SECRET;
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // 4) Kalibrasi suhu & kelembapan
  const int Ncal = 50;
  float sumT = 0, sumH = 0;
  for (int i = 0; i < Ncal; i++) {
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t)) sumT += t;
    if (!isnan(h)) sumH += h;
    delay(100);
  }
  float avgT = sumT / Ncal;
  float avgH = sumH / Ncal;
  tempOffset = TEMP_REF - avgT;
  humOffset  = HUM_REF  - avgH;

  Serial.printf(
    "Kalibrasi selesai:\n  Suhu sensor avg=%.2f°C, ref=%.2f°C → offset=%.2f°C\n"
    "  RH  sensor avg=%.2f%%, ref=%.2f%%   → offset=%.2f%%\n",
    avgT, TEMP_REF, tempOffset,
    avgH, HUM_REF,  humOffset
  );
}

void loop() {
  checkWiFi();
  timeClient.update();

  String path      = "/" + getTimePath();
  int suara        = analogRead(SOUND_SENSOR_PIN);
  float rawT       = dht.readTemperature();
  float rawH       = dht.readHumidity();
  int gas          = analogRead(MQ135_SENSOR_PIN);

  float suhu       = !isnan(rawT) ? rawT + tempOffset : NAN;
  float kelembaban = !isnan(rawH) ? rawH + humOffset  : NAN;

  if (kelembaban < 0) kelembaban = 0;
  else if (kelembaban > 100) kelembaban = 100;

  String deteksi = (suara > 2700 && suara <= 2800) ? "ada" : "tidak ada";

  if (millis() - lastSend >= INTERVAL) {
    lastSend = millis();
    kirimDataLengkap(path, deteksi, suara, suhu, kelembaban, gas);
  }

  delay(100);
}
