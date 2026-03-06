import firebase_admin
from firebase_admin import credentials, firestore
import csv
from datetime import datetime

# Inisialisasi Firebase
cred = credentials.Certificate("tajaun-4bd1d-firebase-adminsdk-fbsvc-9c94a1add7.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

# Baca file CSV
with open('dataset_nyamuk_2000_20days.csv', newline='') as csvfile:
    reader = csv.DictReader(csvfile)
    for row in reader:
        data = {
            'waktu': datetime.strptime(row['waktu'], '%Y-%m-%d %H:%M:%S'),
            'sensor_suara': float(row['sensor_suara']),
            'sensor_suhu': float(row['sensor_suhu']),
            'sensor_kelembapan': float(row['sensor_kelembapan']),
            'sensor_gas': float(row['sensor_gas']),
            'deteksi_nyamuk': row['deteksi_nyamuk']
        }
        db.collection('dataset_nyamuk1').add(data)
