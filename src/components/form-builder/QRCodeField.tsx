import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Play, ScanLine, QrCode } from 'lucide-react';

interface QRCodeFieldProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  errorLevel?: 'L' | 'M' | 'Q' | 'H';
  includeMargin?: boolean;
  frameStyle?: 'none' | 'simple' | 'button' | 'shopping_bag';
  frameLabel?: string;
  frameIcon?: 'none' | 'play' | 'scan' | 'qrcode';
  frameBorderColor?: string;
  frameButtonColor?: string;
  alignment?: 'left' | 'center' | 'right';
}

const FrameIcon: React.FC<{ icon: string; className?: string }> = ({ icon, className = "h-4 w-4" }) => {
  switch (icon) {
    case 'play':
      return <Play className={className} />;
    case 'scan':
      return <ScanLine className={className} />;
    case 'qrcode':
      return <QrCode className={className} />;
    default:
      return null;
  }
};

export const QRCodeField: React.FC<QRCodeFieldProps> = ({
  value,
  size = 128,
  fgColor = '#000000',
  bgColor = '#ffffff',
  errorLevel = 'M',
  includeMargin = true,
  frameStyle = 'none',
  frameLabel = 'SCAN ME',
  frameIcon = 'none',
  frameBorderColor = '#000000',
  frameButtonColor = '#000000',
  alignment = 'left',
}) => {
  const getAlignmentClass = () => {
    switch (alignment) {
      case 'center': return 'flex justify-center';
      case 'right': return 'flex justify-end';
      case 'left':
      default: return 'flex justify-start';
    }
  };

  // Show placeholder if no value
  if (!value || value.trim() === '') {
    return (
      <div className={`w-full ${getAlignmentClass()}`}>
        <div 
          className="flex items-center justify-center border-2 border-dashed border-muted-foreground/30 rounded-lg bg-muted/30"
          style={{ width: size, height: size }}
        >
          <div className="text-center p-4">
            <div className="text-muted-foreground text-sm font-medium">QR Code</div>
            <div className="text-muted-foreground/60 text-xs mt-1">No data configured</div>
          </div>
        </div>
      </div>
    );
  }

  const qrCode = (
    <QRCodeSVG
      value={value}
      size={size}
      fgColor={fgColor}
      bgColor={bgColor}
      level={errorLevel}
      includeMargin={includeMargin}
    />
  );

  const renderFrame = () => {
    switch (frameStyle) {
      case 'simple':
        return (
          <div 
            className="inline-flex flex-col items-center rounded-xl overflow-hidden"
            style={{ 
              border: `3px solid ${frameBorderColor}`,
              backgroundColor: bgColor,
            }}
          >
            <div className="p-3">
              {qrCode}
            </div>
            <div 
              className="w-full py-2 px-4 flex items-center justify-center gap-2"
              style={{ 
                backgroundColor: frameBorderColor,
                color: bgColor,
              }}
            >
              {frameIcon !== 'none' && <FrameIcon icon={frameIcon} className="h-4 w-4" />}
              <span className="text-sm font-bold tracking-wide uppercase">
                {frameLabel}
              </span>
            </div>
          </div>
        );

      case 'button':
        return (
          <div 
            className="inline-flex flex-col items-center rounded-2xl overflow-hidden p-4"
            style={{ 
              border: `3px solid ${frameBorderColor}`,
              backgroundColor: bgColor,
            }}
          >
            {qrCode}
            <div 
              className="mt-3 py-2 px-6 rounded-full"
              style={{ 
                backgroundColor: frameButtonColor,
                color: bgColor,
              }}
            >
              <span className="text-sm font-bold tracking-wide uppercase">
                {frameLabel}
              </span>
            </div>
          </div>
        );

      case 'shopping_bag':
        return (
          <div className="inline-flex flex-col items-center">
            {/* Shopping bag SVG frame */}
            <svg 
              viewBox="0 0 200 260" 
              style={{ width: size + 60, height: (size + 60) * 1.3 }}
              className="drop-shadow-md"
            >
              {/* Bag body */}
              <path 
                d="M20 60 L20 240 Q20 250 30 250 L170 250 Q180 250 180 240 L180 60 Q180 50 170 50 L30 50 Q20 50 20 60"
                fill={bgColor}
                stroke={frameBorderColor}
                strokeWidth="3"
              />
              {/* Bag handles */}
              <path 
                d="M60 50 Q60 20 100 20 Q140 20 140 50"
                fill="none"
                stroke={frameBorderColor}
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* QR code container (foreignObject) */}
              <foreignObject x={(200 - size) / 2} y="65" width={size} height={size}>
                <div style={{ width: size, height: size }}>
                  {qrCode}
                </div>
              </foreignObject>
              {/* Label at bottom */}
              <rect 
                x="50" 
                y={65 + size + 15} 
                width="100" 
                height="30" 
                rx="15"
                fill={frameButtonColor}
              />
              <text 
                x="100" 
                y={65 + size + 35}
                textAnchor="middle"
                fill={bgColor}
                fontSize="12"
                fontWeight="bold"
                style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                {frameLabel}
              </text>
            </svg>
          </div>
        );

      case 'none':
      default:
        return (
          <div className="inline-block rounded-lg overflow-hidden shadow-sm border border-border">
            {qrCode}
          </div>
        );
    }
  };

  return (
    <div className={`w-full ${getAlignmentClass()}`}>
      {renderFrame()}
    </div>
  );
};
