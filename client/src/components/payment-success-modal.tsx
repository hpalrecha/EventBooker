import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Mail, MessageCircle, Calendar, MapPin } from "lucide-react";
import { motion } from "framer-motion";

interface PaymentSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketCode?: string;
  customerName?: string;
  customerEmail?: string;
}

export default function PaymentSuccessModal({ 
  isOpen, 
  onClose, 
  ticketCode,
  customerName,
  customerEmail
}: PaymentSuccessModalProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      // Auto-hide confetti after animation
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-gradient-to-br from-green-50 to-blue-50">
        {/* Confetti Animation */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                initial={{ 
                  x: Math.random() * 400, 
                  y: -10,
                  rotate: 0,
                  scale: 0
                }}
                animate={{ 
                  y: 500, 
                  rotate: 360,
                  scale: [0, 1, 0],
                  x: Math.random() * 400
                }}
                transition={{ 
                  duration: 3,
                  delay: Math.random() * 0.5,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        )}

        <div className="relative p-8 text-center">
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring",
              stiffness: 300,
              damping: 20,
              delay: 0.2
            }}
            className="mx-auto mb-6"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
          </motion.div>

          {/* Main Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-green-700 mb-2"
          >
            Payment Successful! 🎉
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-gray-700 mb-6"
          >
            Welcome to <span className="font-bold text-blue-600">Ignite – Youth Conclave</span>
          </motion.p>

          {/* Ticket Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-xl p-6 border-2 border-green-200 mb-6 shadow-lg"
          >
            <div className="text-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Your Registration Details</h3>
              {customerName && (
                <p className="text-lg text-gray-700 mb-1">👤 <strong>{customerName}</strong></p>
              )}
              {ticketCode && (
                <p className="text-2xl font-mono font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg inline-block">
                  🎫 {ticketCode}
                </p>
              )}
            </div>
            
            {/* Event Details */}
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-500" />
                <span className="text-gray-700"><strong>Date:</strong> September 7, 2025</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-blue-500" />
                <span className="text-gray-700"><strong>Venue:</strong> Tripura Vasini, Palace Grounds</span>
              </div>
            </div>
          </motion.div>

          {/* Notification Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200"
          >
            <h4 className="font-semibold text-blue-800 mb-3">Confirmation Being Sent!</h4>
            <div className="flex justify-center gap-6">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-gray-700">Email with QR Ticket</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-gray-700">WhatsApp Confirmation</span>
              </div>
            </div>
            {customerEmail && (
              <p className="text-xs text-gray-600 mt-2">
                Sending to: {customerEmail}
              </p>
            )}
            <p className="text-xs text-blue-600 mt-2 font-medium">
              You'll receive your QR ticket within 1-2 minutes
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="space-y-3"
          >
            <Button
              onClick={onClose}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
              data-testid="button-close-success-modal"
            >
              Awesome! Let's Go 🚀
            </Button>
            
            <p className="text-xs text-gray-500">
              Keep your QR ticket handy for event check-in
            </p>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}