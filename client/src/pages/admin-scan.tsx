import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Camera, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Mock QR scanner for demo - in real app would use html5-qrcode
interface ScanResult {
  success: boolean;
  name?: string;
  ticketCode?: string;
  message?: string;
}

export default function AdminScan() {
  const [, setLocation] = useLocation();
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanResult, setLastScanResult] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<Array<ScanResult & { timestamp: Date }>>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const checkinMutation = useMutation({
    mutationFn: (token: string) => 
      apiRequest("POST", `/api/checkin?token=${token}`, {}),
    onSuccess: (data: any) => {
      const result: ScanResult = {
        success: true,
        name: data.name,
        ticketCode: data.ticketCode,
      };
      setLastScanResult(result);
      setScanHistory(prev => [{ ...result, timestamp: new Date() }, ...prev.slice(0, 9)]);
      
      toast({
        title: "Check-in Successful",
        description: `${data.name} has been checked in`,
      });

      // Play success sound (if available)
      playSound('success');
    },
    onError: (error: any) => {
      const result: ScanResult = {
        success: false,
        message: error.message || "Check-in failed",
      };
      setLastScanResult(result);
      setScanHistory(prev => [{ ...result, timestamp: new Date() }, ...prev.slice(0, 9)]);
      
      toast({
        title: "Check-in Failed",
        description: error.message || "Invalid QR code",
        variant: "destructive",
      });

      // Play error sound (if available)
      playSound('error');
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

      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Use back camera if available
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // In real implementation, this would initialize html5-qrcode
      // For demo, we'll simulate scanning with a mock QR code after 3 seconds
      setTimeout(() => {
        if (isScanning) {
          // Simulate scanning a valid QR token
          const mockToken = "mock-qr-token-123";
          checkinMutation.mutate(mockToken);
        }
      }, 3000);

      toast({
        title: "Camera Started",
        description: "Point the camera at a QR code to scan",
      });
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please check permissions.",
        variant: "destructive",
      });
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    setIsScanning(false);
    
    // Stop camera stream
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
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
                {/* Camera View */}
                <div className="relative bg-gray-900 rounded-xl overflow-hidden aspect-square">
                  {isScanning ? (
                    <video 
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      data-testid="video-camera"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-gray-400">
                        <Camera className="mx-auto h-16 w-16 mb-4" />
                        <p data-testid="text-camera-placeholder">Camera will appear here</p>
                        <p className="text-sm mt-2" data-testid="text-scanner-instructions">
                          Click "Start Scanning" to begin
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {/* Scanning overlay */}
                  {isScanning && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-64 h-64 border-4 border-neon-green rounded-lg animate-pulse">
                        <div className="w-full h-full border-4 border-transparent border-t-neon-green border-l-neon-green animate-spin rounded-lg"></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex justify-center space-x-4">
                  {!isScanning ? (
                    <Button 
                      onClick={startScanning}
                      className="bg-gradient-to-r from-neon-green to-neon-blue text-white px-8 py-3 font-semibold"
                      data-testid="button-start-scanning"
                    >
                      <Camera className="mr-2 h-4 w-4" />
                      Start Scanning
                    </Button>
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

                {/* Demo Instructions */}
                <Alert data-testid="alert-demo-info">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Demo Mode:</strong> This scanner will simulate a successful check-in after 3 seconds of scanning. 
                    In production, this would scan real QR codes from event tickets.
                  </AlertDescription>
                </Alert>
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
    </div>
  );
}
