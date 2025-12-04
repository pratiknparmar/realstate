"use client";
import React, { useState } from "react";
import { Upload, Trash2 } from "lucide-react";

export interface ImageUploadManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

const ImageUploadManager: React.FC<ImageUploadManagerProps> = ({ images, onChange }) => {
  const [localImages, setLocalImages] = useState<string[]>(images || []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files);

    // Limit check (max 6)
    if (localImages.length + selectedFiles.length > 6) {
      alert("You can only upload up to 6 images.");
      e.target.value = "";
      return;
    }

    // Generate previews
    const newFileUrls = selectedFiles.map((file) => URL.createObjectURL(file));
    const newImages = [...localImages, ...newFileUrls];

    setLocalImages(newImages);
    onChange(newImages);

    e.target.value = ""; // reset input so same file can be uploaded again
  };

  const removeImage = (index: number) => {
    const newImages = localImages.filter((_, i) => i !== index);
    setLocalImages(newImages);
    onChange(newImages);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-4">
        {localImages.map((img, index) => (
          <div key={index} className="relative w-full h-32">
            <img
              src={img}
              alt={`upload-${index}`}
              className="w-full h-full object-cover rounded-lg"
            />
            <button
              type="button"
              className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded"
              onClick={() => removeImage(index)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {localImages.length < 6 && (
        <label className="flex flex-col items-center justify-center w-full h-32 mt-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-100">
          <Upload className="w-8 h-8 text-gray-500" />
          <span className="text-gray-600 text-sm">Upload Images</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      )}
    </div>
  );
};

export default ImageUploadManager;
