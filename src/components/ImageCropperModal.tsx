// src/components/ImageCropperModal.tsx
'use client'

import React, { useState, useRef } from 'react'
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from 'react-image-crop'
import { canvasPreview } from './canvasPreview' // We'll create this in Step 3
import 'react-image-crop/dist/ReactCrop.css'

// Helper to center the aspect crop
function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  )
}

interface ImageCropperModalProps {
  src: string
  onClose: () => void
  onCropComplete: (file: File) => void
}

export default function ImageCropperModal({
  src,
  onClose,
  onCropComplete,
}: ImageCropperModalProps) {
  const imgRef = useRef<HTMLImageElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
  const [isCropping, setIsCropping] = useState(false);

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget
    setCrop(centerAspectCrop(width, height, 1 / 1)) // 1:1 aspect ratio
  }

  async function handleCrop() {
    if (isCropping || !completedCrop || !imgRef.current || !previewCanvasRef.current) {
      return
    }

    try {
        setIsCropping(true);
        await canvasPreview(
            imgRef.current,
            previewCanvasRef.current,
            completedCrop,
        )

        previewCanvasRef.current.toBlob((blob) => {
            if (!blob) {
                throw new Error('Failed to create blob')
            }
            // Convert blob to file
            const croppedFile = new File([blob], 'profilePicture.jpg', { type: 'image/jpeg' });
            onCropComplete(croppedFile);
        }, 'image/jpeg', 0.95); // 95% quality JPEG

    } catch (e) {
        console.error('Error cropping image:', e)
    } finally {
        setIsCropping(false);
    }
  }

  return (
    // Simple Modal Overlay
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
      <div className="bg-white p-6 rounded-lg max-w-md w-full">
        <h2 className="text-xl font-semibold mb-4 text-black">Crop your image</h2>
        
        {/* ReactCrop Component */}
        <div className='flex justify-center'>
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={1}
              circularCrop={true} // This makes it a circle!
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                alt="Crop me"
                src={src}
                onLoad={onImageLoad}
                style={{ maxHeight: '70vh' }}
              />
            </ReactCrop>
        </div>

        {/* Hidden canvas for preview/drawing */}
        {!!completedCrop && (
          <canvas
            ref={previewCanvasRef}
            style={{
              display: 'none', // Hide the canvas
              objectFit: 'contain',
              width: completedCrop.width,
              height: completedCrop.height,
            }}
          />
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-gray-700 bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCrop}
            disabled={isCropping}
            className="px-4 py-2 rounded-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-500"
          >
            {isCropping ? 'Saving...' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  )
}