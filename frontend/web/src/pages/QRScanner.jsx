import { useState, useRef, useEffect } from 'react'
import { attendanceAPI } from '../api/attendance'
import { QrCode, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const QRScanner = () => {
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState(null)
  const [scanType, setScanType] = useState('entry')
  const [staffLocation, setStaffLocation] = useState(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    getCurrentLocation()
  }, [])

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setStaffLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          })
        },
        (error) => {
          console.error('Error getting location:', error)
          toast.error('Unable to get location. Please enable location services.')
        }
      )
    } else {
      toast.error('Geolocation is not supported by this browser.')
    }
  }

  const startScanning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setIsScanning(true)
        setScanResult(null)
      }
    } catch (error) {
      console.error('Error accessing camera:', error)
      toast.error('Unable to access camera. Please check permissions.')
    }
  }

  const stopScanning = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setIsScanning(false)
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const handleQRScan = async (qrToken) => {
    if (!staffLocation) {
      toast.error('Location not available. Please refresh and try again.')
      return
    }

    try {
      const scanData = {
        qrToken,
        staffLatitude: staffLocation.latitude,
        staffLongitude: staffLocation.longitude,
        scanType
      }

      const result = await attendanceAPI.scanQR(scanData)
      
      setScanResult({
        success: true,
        message: result.message,
        student: result.student,
        session: result.session,
        attendance: result.attendance
      })
      
      toast.success(result.message)
      stopScanning()
    } catch (error) {
      const message = error.response?.data?.error || 'Scan failed'
      setScanResult({
        success: false,
        message,
        error: error.response?.data
      })
      toast.error(message)
      stopScanning()
    }
  }

  const resetScan = () => {
    setScanResult(null)
    setScanType('entry')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">QR Code Scanner</h1>
        <p className="text-gray-600">Scan student QR codes to mark attendance</p>
      </div>

      {/* Scan Type Selection */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Scan Type</h3>
        <div className="flex space-x-4">
          <button
            onClick={() => setScanType('entry')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              scanType === 'entry'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Entry Scan
          </button>
          <button
            onClick={() => setScanType('exit')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              scanType === 'exit'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Exit Scan
          </button>
        </div>
      </div>

      {/* Scanner */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">QR Scanner</h3>
          <div className="flex space-x-2">
            {!isScanning ? (
              <button
                onClick={startScanning}
                className="btn-primary flex items-center space-x-2"
              >
                <QrCode className="h-4 w-4" />
                <span>Start Scanning</span>
              </button>
            ) : (
              <button
                onClick={stopScanning}
                className="btn-secondary flex items-center space-x-2"
              >
                <span>Stop Scanning</span>
              </button>
            )}
          </div>
        </div>

        {isScanning && (
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-64 bg-gray-900 rounded-lg object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="border-2 border-white border-dashed w-48 h-48 rounded-lg flex items-center justify-center">
                <QrCode className="h-12 w-12 text-white opacity-50" />
              </div>
            </div>
          </div>
        )}

        {!isScanning && !scanResult && (
          <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
            <div className="text-center">
              <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Click "Start Scanning" to begin</p>
            </div>
          </div>
        )}
      </div>

      {/* Scan Result */}
      {scanResult && (
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            {scanResult.success ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <XCircle className="h-6 w-6 text-red-600" />
            )}
            <h3 className="text-lg font-semibold text-gray-900">Scan Result</h3>
          </div>
          
          <div className={`p-4 rounded-lg ${
            scanResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <p className={`font-medium ${
              scanResult.success ? 'text-green-800' : 'text-red-800'
            }`}>
              {scanResult.message}
            </p>
            
            {scanResult.success && scanResult.student && (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-gray-600">
                  <strong>Student:</strong> {scanResult.student.name}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Student ID:</strong> {scanResult.student.studentId}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Session:</strong> {scanResult.session}
                </p>
              </div>
            )}
          </div>
          
          <div className="mt-4 flex space-x-2">
            <button
              onClick={resetScan}
              className="btn-primary"
            >
              Scan Another
            </button>
            {!scanResult.success && (
              <button
                onClick={() => {
                  setScanResult(null)
                  startScanning()
                }}
                className="btn-secondary"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      )}

      {/* Location Status */}
      <div className="card">
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-gray-500" />
          <span className="text-sm text-gray-600">
            Location: {staffLocation ? 'Available' : 'Not available'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default QRScanner

