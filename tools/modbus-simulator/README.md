# Modbus TCP Slave Simulator

ModbusLens test etmek için basit Modbus TCP slave server'ı.

## Kurulum

```bash
cd tools/modbus-simulator
npm install
```

## Çalıştırma

```bash
npm start
# veya development mode için:
npm run dev
```

## Bağlantı Bilgileri

- **Host**: `127.0.0.1` (localhost)
- **Port**: `8502` 
- **Unit ID**: `1`

## Test Verileri

Server başladığında hazır test verileri yüklenir:

### Coils (0x) - Read/Write Boolean
- Address 0: `true`
- Address 1: `false`
- Address 5: `true` (her 5 saniyede toggle)

### Discrete Inputs (1x) - Read-Only Boolean  
- Address 0: `true`
- Address 2: `true` (her 5 saniyede toggle)

### Input Registers (3x) - Read-Only 16-bit
- Address 0: `12345`
- Address 1: `67890`
- Address 10: `100` (random değişir)
- Address 11: `200`

### Holding Registers (4x) - Read/Write 16-bit
- Address 0: `1000`
- Address 1: `2000` 
- Address 5: `42`
- Address 10: `9999` (random değişir)

## ModbusLens'te Test

1. Modbus simulator'ı çalıştır: `npm start`
2. ModbusLens'i aç
3. "New Connection" oluştur:
   - **Name**: Test Server
   - **Type**: TCP
   - **Host**: `localhost`
   - **Port**: `8502`
   - **Unit ID**: `1`
4. "Connect" butonuna bas
5. "Registers" sekmesinde test verilerini oku

## Desteklenen Modbus Fonksiyonları

- **FC 1**: Read Coils (0x)
- **FC 2**: Read Discrete Inputs (1x)  
- **FC 3**: Read Holding Registers (4x)
- **FC 4**: Read Input Registers (3x)
- **FC 5**: Write Single Coil
- **FC 6**: Write Single Holding Register
- **FC 15**: Write Multiple Coils
- **FC 16**: Write Multiple Holding Registers

## Loglar

Server tüm Modbus request/response işlemlerini console'a yazdırır:

```
📖 Read Holding Registers: addr=0, length=2, unitID=1
✅ Returning holding registers: 1000,2000

✏️  Write Single Holding Register: addr=5, value=123, unitID=1
✅ Holding register 5 set to 123
```