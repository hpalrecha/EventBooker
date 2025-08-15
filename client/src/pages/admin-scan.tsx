import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, Camera, CheckCircle, XCircle, AlertCircle, QrCode } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
interface ScanResult {
  success: boolean;
  name?: string;
  ticketCode?: string;
  message?: string;
}

export default function AdminScan() {
  const [, setLocation] = useLocation();
  const [isScanning, setIsScanning] = useState(false);
  const [scannerPaused, setScannerPaused] = useState(false);
  const [lastScanResult, setLastScanResult] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<Array<ScanResult & { timestamp: Date }>>([]);
  const [manualToken, setManualToken] = useState("");
  const [useDirectCamera, setUseDirectCamera] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successDialogData, setSuccessDialogData] = useState<{ name: string; ticketCode: string } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const { toast } = useToast();

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/dashboard');
        if (!response.ok) {
          toast({
            title: "Login Required",
            description: "Please login to access the QR scanner",
            variant: "destructive",
          });
          setLocation('/admin/login');
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setLocation('/admin/login');
      }
    };
    
    checkAuth();
  }, [setLocation, toast]);

  const checkinMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await apiRequest("POST", `/api/admin/checkin?token=${token}`, {});
      const data = await response.json();
      return data;
    },
    onSuccess: (data: any) => {
      console.log("Check-in response data:", data);
      const result: ScanResult = {
        success: true,
        name: data.name,
        ticketCode: data.ticketCode,
      };
      setLastScanResult(result);
      setScanHistory(prev => [{ ...result, timestamp: new Date() }, ...prev.slice(0, 9)]);
      
      // Pause scanner and show success dialog
      setScannerPaused(true);
      setSuccessDialogData({ name: data.name, ticketCode: data.ticketCode });
      setShowSuccessDialog(true);

      // Play success sound (if available)
      playSound('success');
      
      // Pause the scanner temporarily
      if (scannerRef.current) {
        try {
          scannerRef.current.pause();
        } catch (e) {
          console.log("Could not pause scanner:", e);
        }
      }
    },
    onError: (error: any) => {
      const result: ScanResult = {
        success: false,
        message: error.message || "Check-in failed",
      };
      setLastScanResult(result);
      setScanHistory(prev => [{ ...result, timestamp: new Date() }, ...prev.slice(0, 9)]);
      
      // Check if it's an auth error
      if (error.message === "Unauthorized") {
        toast({
          title: "Session Expired",
          description: "Please login again to continue scanning",
          variant: "destructive",
        });
        setLocation('/admin/login');
        return;
      }
      
      // Check if it's a duplicate scan
      if (error.message && error.message.includes("already been checked in")) {
        toast({
          title: "Already Checked In",
          description: error.message,
          variant: "destructive",
          duration: 3000,
        });
      } else {
        toast({
          title: "Check-in Failed",
          description: error.message || "Invalid QR code",
          variant: "destructive",
          duration: 3000,
        });
      }

      // Play error sound (if available)
      playSound('error');
      
      // Scanner remains open for next scan - no need to stop
    },
  });

  const playSound = (type: 'success' | 'error') => {
    // Create audio context for beep sounds
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = type === 'success' ? 800 : 400;
      oscillator.type = 'square';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      // Audio not available
    }
  };

  const startScanning = async () => {
    try {
      setIsScanning(true);
      setLastScanResult(null);

      // Request camera permission first
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        // Stop the stream immediately as we just needed permission
        stream.getTracks().forEach(track => track.stop());
        console.log("Camera permission granted");
      } catch (permissionError) {
        console.error("Camera permission denied:", permissionError);
        toast({
          title: "Camera Permission Required",
          description: "Please allow camera access to use the QR scanner. Check your browser settings.",
          variant: "destructive",
        });
        setIsScanning(false);
        return;
      }

      // Clear any existing scanner first
      const element = document.getElementById("qr-reader");
      if (element) {
        element.innerHTML = "";
      }

      // Wait for DOM to be ready and initialize scanner
      setTimeout(async () => {
        const scannerElement = document.getElementById("qr-reader");
        if (!scannerElement) {
          console.error("QR reader element not found");
          toast({
            title: "Scanner Error",
            description: "Could not find scanner element. Please refresh the page.",
            variant: "destructive",
          });
          setIsScanning(false);
          return;
        }

        console.log("Initializing QR scanner...");

        const html5QrcodeScanner = new Html5QrcodeScanner(
          "qr-reader",
          { 
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
            showTorchButtonIfSupported: true,
            showZoomSliderIfSupported: true,
            defaultZoomValueIfSupported: 2,
            rememberLastUsedCamera: true,
            useBarCodeDetectorIfSupported: true,
            // Force camera mode only
            supportedScanTypes: [0] // 0 = camera scan, 1 = file scan
          },
          false
        );

      const onScanSuccess = (decodedText: string) => {
        console.log("QR Code scanned:", decodedText);
        
        // Extract token from QR code URL (handles various URL formats)
        let token = null;
        
        // Try different patterns for token extraction
        const patterns = [
          /token=([^&]+)/,           // ?token=abc
          /\/scan\/([^\/\?]+)/,      // /scan/abc
          /qr[_-]?token[=:]([^&\s]+)/i,  // qr_token= or qrtoken:
          /([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/i // UUID pattern
        ];
        
        for (const pattern of patterns) {
          const match = decodedText.match(pattern);
          if (match) {
            token = match[1];
            break;
          }
        }
        
        // If no token pattern found, check if the entire string is a token (fallback)
        if (!token && decodedText.length > 10 && decodedText.length < 100 && !decodedText.includes(' ')) {
          token = decodedText;
        }
        
        if (token) {
          console.log("Extracted token:", token);
          checkinMutation.mutate(token);
          // Don't clear scanner immediately, let the success handler control it
          setIsScanning(false);
        } else {
          toast({
            title: "Invalid QR Code",
            description: "This QR code is not from a valid event ticket. Scanned: " + decodedText.substring(0, 50),
            variant: "destructive",
          });
        }
      };

      const onScanFailure = (error: string) => {
        // Ignore frequent scan failures during continuous scanning
        if (error.includes("No QR code found") || 
            error.includes("QR code parse error") ||
            error.includes("NotFoundException")) {
          return;
        }
        console.log("QR scan error:", error);
      };

        try {
          html5QrcodeScanner.render(onScanSuccess, onScanFailure);
          scannerRef.current = html5QrcodeScanner;
          console.log("QR scanner rendered successfully");

          // Wait a bit more and try to trigger camera automatically
          setTimeout(() => {
            const cameraButton = document.querySelector('#qr-reader__camera_selection button');
            const startCameraButton = document.querySelector('#qr-reader button');
            const scanButton = document.querySelector('[data-action="start"]');
            
            if (cameraButton) {
              console.log("Auto-clicking camera selection button");
              (cameraButton as HTMLButtonElement).click();
            } else if (startCameraButton) {
              console.log("Auto-clicking start camera button");
              (startCameraButton as HTMLButtonElement).click();
            } else if (scanButton) {
              console.log("Auto-clicking scan button");
              (scanButton as HTMLButtonElement).click();
            } else {
              console.log("No camera button found, trying direct camera approach");
              setUseDirectCamera(true);
              startDirectCamera();
            }
          }, 1000);

          toast({
            title: "Scanner Ready",
            description: "Camera should start automatically. If not, try the Direct Camera option below.",
          });
        } catch (renderError) {
          console.error("Scanner render error:", renderError);
          toast({
            title: "Scanner Error",
            description: "Failed to initialize camera scanner. Please check camera permissions.",
            variant: "destructive",
          });
          setIsScanning(false);
        }
      }, 500);
    } catch (error: any) {
      console.error("Scanner startup error:", error);
      toast({
        title: "Scanner Error",
        description: "Could not initialize QR scanner. Please try refreshing the page.",
        variant: "destructive",
      });
      setIsScanning(false);
    }
  };

  const startDirectCamera = async () => {
    try {
      setUseDirectCamera(true);
      console.log("Starting direct camera approach...");
      
      // Step 1: Request camera permission with explicit back camera preference
      let permissionGranted = false;
      try {
        // Try to get permission with back camera constraint first
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: { exact: "environment" }
          } 
        });
        console.log("Back camera permission granted");
        // Stop the stream immediately after getting permission
        stream.getTracks().forEach(track => track.stop());
        permissionGranted = true;
      } catch (backCameraError) {
        console.log("Back camera permission failed, trying general permission:", backCameraError);
        try {
          // Fallback to general camera permission
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          console.log("General camera permission granted");
          stream.getTracks().forEach(track => track.stop());
          permissionGranted = true;
        } catch (permError) {
          console.error("Camera permission denied:", permError);
          toast({
            title: "Camera Permission Required",
            description: "Please allow camera access in your browser settings to scan QR codes.",
            variant: "destructive",
          });
          setIsScanning(false);
          setUseDirectCamera(false);
          return;
        }
      }

      if (!permissionGranted) {
        return;
      }

      // Step 2: Clear previous scanner
      const element = document.getElementById("qr-reader");
      if (element) {
        element.innerHTML = "";
      }

      const html5QrCode = new Html5Qrcode("qr-reader");
      
      const onScanSuccess = (decodedText: string) => {
        console.log("QR Code scanned:", decodedText);
        
        // Extract token from the decoded text
        let token = null;
        
        // Try to find a token pattern in the QR code text
        const tokenMatch = decodedText.match(/token=([a-f0-9-]+)/i);
        if (tokenMatch) {
          token = tokenMatch[1];
        }
        
        // Try URL pattern  
        const urlMatch = decodedText.match(/\/success\?token=([a-f0-9-]+)/);
        if (urlMatch) {
          token = urlMatch[1];
        }
        
        // If no token pattern found, check if the entire string is a token-like format
        if (!token && /^[a-f0-9-]{10,}$/i.test(decodedText)) {
          token = decodedText;
        }
        
        // Also try to extract from full URLs
        if (!token) {
          const fullUrlMatch = decodedText.match(/token=([a-f0-9-]+)/i);
          if (fullUrlMatch) {
            token = fullUrlMatch[1];
          }
        }
        
        if (token) {
          console.log("Extracted token:", token);
          // Don't stop the scanner - keep it running for continuous scanning
          checkinMutation.mutate(token);
        } else {
          toast({
            title: "Invalid QR Code", 
            description: "This QR code doesn't contain a valid event ticket.",
            variant: "destructive",
          });
        }
      };

      const onScanError = (errorMessage: string) => {
        // Silently ignore scan errors - they happen frequently during scanning
      };

      const config = {
        fps: 10,
        qrbox: { width: 280, height: 280 },
        aspectRatio: 1.0,
        disableFlip: false
      };
      
      // Step 3: Try to get cameras first for mobile compatibility
      try {
        const devices = await Html5Qrcode.getCameras();
        console.log("Available cameras:", devices.map(d => ({ id: d.id, label: d.label })));
        
        if (!devices || devices.length === 0) {
          throw new Error("No cameras available on this device");
        }
        
        // For mobile devices, be more aggressive in selecting back camera
        let selectedCamera = devices[0]; // Default to first camera
        
        // Multiple strategies to find back camera (mobile devices have different naming)
        const backCamera = devices.find(device => {
          const label = device.label.toLowerCase();
          return label.includes('back') || 
                 label.includes('rear') ||
                 label.includes('environment') ||
                 label.includes('camera 0') ||  // Often back camera on Android
                 label.includes('camera 1') ||  // Sometimes back camera
                 label.includes('main') ||      // Main camera usually back
                 label.includes('world') ||     // World-facing camera
                 (label.includes('camera') && 
                  !label.includes('front') && 
                  !label.includes('user') && 
                  !label.includes('selfie') &&
                  !label.includes('face'));
        }) || 
        // If no clear back camera found, prefer cameras with higher index (usually back)
        (devices.length > 1 ? devices[devices.length - 1] : null);
        
        if (backCamera && backCamera !== devices[0]) {
          selectedCamera = backCamera;
          console.log("✓ Found back camera:", backCamera.label);
        } else if (devices.length > 1) {
          // Force use of last camera (most likely back on mobile)
          selectedCamera = devices[devices.length - 1];
          console.log("⚠ Using last camera (forcing back):", selectedCamera.label);
        } else {
          console.log("⚠ Only one camera available:", selectedCamera.label);
        }
        
        // Force start with specific camera device ID (most reliable method)
        console.log("🎯 Attempting to start camera with ID:", selectedCamera.id, "Label:", selectedCamera.label);
        
        await html5QrCode.start(
          selectedCamera.id,  // Use specific device ID, not constraints
          {
            ...config,
            // Force back camera settings
            aspectRatio: 1.0
          },
          onScanSuccess,
          onScanError
        );
        console.log("✓ Camera started successfully with device ID:", selectedCamera.id);
        
        toast({
          title: "Camera Ready - Continuous Scanning",
          description: `Camera is active. Scan multiple QR codes without stopping.`,
          variant: "default",
          duration: 4000,
        });
        
      } catch (cameraError) {
        console.error("All camera methods failed:", cameraError);
        throw new Error("Could not start camera. Please check camera permissions and try again.");
      }
      
    } catch (err: any) {
      console.error("Camera initialization failed:", err);
      setIsScanning(false);
      setUseDirectCamera(false);
      
      let errorMessage = "Could not start camera. ";
      if (err.name === 'NotAllowedError') {
        errorMessage = "Camera access was denied. Please allow camera access in your browser settings and refresh the page.";
      } else if (err.name === 'NotFoundError') {
        errorMessage = "No camera found on this device. Please ensure your device has a working camera.";
      } else if (err.name === 'NotReadableError') {
        errorMessage = "Camera is being used by another application. Please close other apps using the camera.";
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = "Camera constraints not supported. Try using a different device.";
      } else {
        errorMessage += err.message || "Please check camera permissions and try again.";
      }
      
      toast({
        title: "Camera Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleScanNext = () => {
    setShowSuccessDialog(false);
    setSuccessDialogData(null);
    setScannerPaused(false);
    
    // Resume the scanner
    if (scannerRef.current) {
      try {
        scannerRef.current.resume();
        console.log("Scanner resumed for next scan");
      } catch (e) {
        console.log("Could not resume scanner, restarting:", e);
        // If resume fails, restart the scanning process
        stopScanning();
        setTimeout(() => startScanning(), 500);
      }
    } else {
      // If no scanner reference, restart scanning
      startScanning();
    }
  };

  const stopScanning = () => {
    setIsScanning(false);
    setUseDirectCamera(false);
    
    try {
      // Stop all active scanners
      const html5QrCode = new Html5Qrcode("qr-reader");
      if (html5QrCode.getState() === Html5QrcodeScannerState.SCANNING) {
        html5QrCode.stop();
      }
    } catch (error) {
      console.log("Scanner stop error (expected):", error);
    }
    
    try {
      // Clear the html5-qrcode scanner
      const element = document.getElementById("qr-reader");
      if (element) {
        element.innerHTML = "";
      }
      
      toast({
        title: "Scanner Stopped",
        description: "QR scanner has been stopped",
      });
    } catch (error) {
      console.log("Error stopping scanner:", error);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  useEffect(() => {
    return () => {
      // Cleanup camera on unmount
      stopScanning();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-neon-blue to-neon-pink p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/admin/dashboard')} 
              className="text-white hover:bg-white/20"
              data-testid="button-back-admin"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
            <h1 className="text-3xl font-black text-white" data-testid="heading-qr-scanner">QR Code Scanner</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scanner Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center" data-testid="heading-scanner">
                <Camera className="mr-2 h-5 w-5" />
                QR Code Scanner
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* QR Scanner */}
                <div className="relative bg-gray-900 rounded-xl overflow-hidden min-h-[400px]">
                  <div id="qr-reader" className="w-full h-full min-h-[400px]"></div>
                  {!isScanning && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-gray-400">
                        <Camera className="mx-auto h-16 w-16 mb-4" />
                        <p data-testid="text-camera-placeholder">QR Scanner will appear here</p>
                        <p className="text-sm mt-2" data-testid="text-scanner-instructions">
                          Click "Start Scanning" to begin
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex justify-center space-x-4 flex-wrap gap-2">
                  {!isScanning ? (
                    <>
                      <Button 
                        onClick={startScanning}
                        className="bg-gradient-to-r from-neon-green to-neon-blue text-white px-6 py-3 font-semibold"
                        data-testid="button-start-scanning"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Start Scanning
                      </Button>
                      <Button 
                        onClick={startDirectCamera}
                        className="bg-gradient-to-r from-neon-pink to-neon-purple text-white px-6 py-3 font-semibold"
                        data-testid="button-direct-camera"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Direct Camera
                      </Button>
                    </>
                  ) : (
                    <Button 
                      onClick={stopScanning}
                      variant="outline"
                      className="px-8 py-3"
                      data-testid="button-stop-scanning"
                    >
                      Stop Scanner
                    </Button>
                  )}
                </div>

                {/* Scanner Instructions */}
                <Alert data-testid="alert-scanner-info">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>How to use:</strong> 
                    <br />1. Click "Start Scanning" to initialize the scanner
                    <br />2. Click "Scan using camera directly" in the scanner interface
                    <br />3. Allow camera access when prompted by your browser
                    <br />4. Point your camera at the QR code on event tickets
                    <br />5. The scanner will automatically process valid QR codes for check-in
                  </AlertDescription>
                </Alert>

                {/* Manual Token Input - Backup Option */}
                <div className="border-t-4 border-black pt-6 mt-6">
                  <h3 className="text-xl text-display text-black mb-4">MANUAL TOKEN CHECK-IN</h3>
                  <div className="flex gap-4">
                    <input
                      type="text"
                      placeholder="Enter QR token manually..."
                      value={manualToken}
                      onChange={(e) => setManualToken(e.target.value)}
                      className="flex-1 h-12 border-4 border-black rounded-none text-mono font-bold px-4"
                      data-testid="input-manual-token"
                    />
                    <Button
                      onClick={() => {
                        if (manualToken.trim()) {
                          checkinMutation.mutate(manualToken.trim());
                          setManualToken("");
                        }
                      }}
                      disabled={!manualToken.trim() || checkinMutation.isPending}
                      className="brutal-button"
                      data-testid="button-manual-checkin"
                    >
                      CHECK IN
                    </Button>
                  </div>
                  <p className="text-sm text-black/60 mt-2">
                    Backup option: Enter the QR token manually if scanner is not working
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Latest Scan Result */}
            {lastScanResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center" data-testid="heading-scan-result">
                    {lastScanResult.success ? (
                      <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="mr-2 h-5 w-5 text-red-500" />
                    )}
                    Scan Result
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {lastScanResult.success ? (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4" data-testid="result-success">
                      <div className="flex items-center mb-2">
                        <CheckCircle className="text-green-500 h-6 w-6 mr-3" />
                        <div>
                          <p className="font-semibold text-green-800" data-testid="text-participant-name">
                            {lastScanResult.name}
                          </p>
                          <p className="text-sm text-green-600" data-testid="text-success-message">
                            Successfully checked in!
                          </p>
                          {lastScanResult.ticketCode && (
                            <p className="text-xs text-green-600 mt-1" data-testid="text-ticket-code">
                              Ticket: {lastScanResult.ticketCode}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4" data-testid="result-error">
                      <div className="flex items-center">
                        <XCircle className="text-red-500 h-6 w-6 mr-3" />
                        <div>
                          <p className="font-semibold text-red-800">Check-in Failed</p>
                          <p className="text-sm text-red-600" data-testid="text-error-message">
                            {lastScanResult.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Scan History */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="heading-scan-history">Recent Scans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scanHistory.length === 0 ? (
                    <p className="text-gray-500 text-center py-4" data-testid="text-no-scans">
                      No scans yet. Start scanning to see results here.
                    </p>
                  ) : (
                    scanHistory.map((scan, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        data-testid={`scan-history-${index}`}
                      >
                        <div className="flex items-center">
                          {scan.success ? (
                            <CheckCircle className="text-green-500 h-4 w-4 mr-2" />
                          ) : (
                            <XCircle className="text-red-500 h-4 w-4 mr-2" />
                          )}
                          <div>
                            <p className="text-sm font-medium" data-testid={`scan-name-${index}`}>
                              {scan.name || 'Failed Scan'}
                            </p>
                            <p className="text-xs text-gray-500" data-testid={`scan-time-${index}`}>
                              {formatTime(scan.timestamp)}
                            </p>
                          </div>
                        </div>
                        {scan.ticketCode && (
                          <span className="text-xs text-gray-600" data-testid={`scan-ticket-${index}`}>
                            {scan.ticketCode}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-green-600">
            <CheckCircle className="mr-3 h-6 w-6" />
            Check-in Successful!
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {successDialogData && (
            <div className="text-center space-y-2">
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <QrCode className="mx-auto h-12 w-12 text-green-600 mb-4" />
                <p className="text-lg font-semibold text-green-800">
                  {successDialogData.name}
                </p>
                <p className="text-sm text-green-600 mt-2">
                  has been successfully checked in!
                </p>
                {successDialogData.ticketCode && (
                  <p className="text-xs text-green-500 mt-2 font-mono">
                    Ticket: {successDialogData.ticketCode}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button 
            onClick={handleScanNext}
            className="w-full bg-gradient-to-r from-neon-green to-neon-blue text-white py-3 font-semibold"
          >
            <Camera className="mr-2 h-4 w-4" />
            Scan Next
          </Button>
        </DialogFooter>
      </DialogContent>
      </Dialog>
    </div>
  );
}
