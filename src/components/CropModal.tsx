'use client';
import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '@/utils/cropImage';
import { motion } from 'framer-motion';

interface CropModalProps {
  image: string;
  onCancel: () => void;
  onCropComplete: (file: File) => void;
}

interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

const CropModal: React.FC<CropModalProps> = ({ image, onCancel, onCropComplete }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<PixelCrop | null>(null); // ✅ allow null

  const onCropCompleteHandler = useCallback((_: PixelCrop, croppedAreaPixels: PixelCrop) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!croppedAreaPixels) return; // ✅ prevent null error
    try {
      const croppedBlob = await getCroppedImg(image, croppedAreaPixels);
      const croppedFile = new File([croppedBlob], 'cropped.jpeg', { type: 'image/jpeg' });
      onCropComplete(croppedFile);
    } catch (e) {
      console.error(e);
    }
  }, [croppedAreaPixels, image, onCropComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-50"
    >
      <div className="relative w-[90vw] h-[70vh] sm:w-[400px] sm:h-[400px]">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropCompleteHandler}
        />
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={onCancel}
          className="px-6 py-2 bg-gray-700 text-white rounded-full"
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          className="px-6 py-2 bg-[#0A84FF] text-white rounded-full"
        >
          Done
        </button>
      </div>
    </motion.div>
  );
};

export default CropModal;
