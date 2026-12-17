import { useState } from 'react';
import { Images } from 'lucide-react';
import { ASSET_IMAGES } from '../../constants/cmsSeed';
import { SafeImage } from '../SafeImage';

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
}

const SAVED_LIBRARY_IMAGES: { label: string; url: string }[] = [
  { label: 'Hero Banner', url: ASSET_IMAGES.hero },
  { label: 'Almond', url: ASSET_IMAGES.almond },
  { label: 'Progress', url: ASSET_IMAGES.progress },
  { label: 'Pon Pon', url: ASSET_IMAGES.ponpon },
  { label: 'Fan Meeting', url: ASSET_IMAGES.fanmeeting },
  { label: 'Venue MCC Hall', url: ASSET_IMAGES.venue },
  { label: 'ARM SHARE', url: ASSET_IMAGES.achievementArmShare },
  { label: 'Praew Awards', url: ASSET_IMAGES.achievementPraew },
  { label: 'Love After Class', url: ASSET_IMAGES.achievementLoveAfterClass },
  { label: 'When Oranges Fall', url: ASSET_IMAGES.achievementOranges },
  { label: 'Box Office Awards', url: ASSET_IMAGES.achievementBoxOffice },
  { label: 'LoveSick 2024', url: ASSET_IMAGES.achievementLoveSick },
  { label: 'Song: Worth the Wait', url: ASSET_IMAGES.song3 },
  { label: 'Song: Shake', url: ASSET_IMAGES.song2 },
  { label: 'Song: Just Be...', url: ASSET_IMAGES.song1 },
];

export function ImageUploaderField({ label, value, onChange }: ImageUploaderFieldProps) {
  const [showLibrary, setShowLibrary] = useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#34495E]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="w-24 h-16 rounded-xl overflow-hidden bg-[#F5F9FC] border border-[#DCEEFF] shrink-0">
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/seed-images/... หรือ https://..."
              className="flex-1 px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] focus:outline-2 focus:outline-[#7897B2]"
            />
            <button
              type="button"
              onClick={() => setShowLibrary((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#DCEEFF]/70 hover:bg-[#DCEEFF] text-xs font-medium text-[#34495E] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Images className="w-3.5 h-3.5" />
              <span>{showLibrary ? 'ปิดคลังรูป' : 'เลือกรูปที่บันทึกไว้'}</span>
            </button>
          </div>
          <p className="text-[11px] text-[#8294A5]">
            ใส่ลิงก์รูปถาวร (https://...) หรือเลือกจากคลังรูปภาพที่บันทึกไว้ในเว็บไซต์เพื่อให้รูปไม่หายเมื่ออัปเดตเว็บ
          </p>
        </div>
      </div>

      {showLibrary && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 p-3 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          {SAVED_LIBRARY_IMAGES.map((img) => {
            const selected = value === img.url;
            return (
              <button
                key={img.url}
                type="button"
                onClick={() => {
                  onChange(img.url);
                  setShowLibrary(false);
                }}
                className={`group text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  selected
                    ? 'border-[#3B82F6] ring-2 ring-[#93C5FD]'
                    : 'border-[#DCEEFF] hover:border-[#7897B2]'
                }`}
              >
                <div className="aspect-[4/3] bg-white overflow-hidden">
                  <SafeImage
                    src={img.url}
                    alt={img.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="px-1.5 py-1 text-[10px] font-medium text-[#24435A] truncate bg-white">
                  {img.label}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
