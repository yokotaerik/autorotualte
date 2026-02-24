import React from 'react';

interface BBox {
  x_center: number;
  y_center: number;
  width: number;
  height: number;
}

interface Annotation {
  class_id: number;
  confidence: number;
  data: BBox;
}

interface Props {
  imageUrl: string;
  annotations: Annotation[];
  onReject?: (index: number) => void;
}

export const DetectionCanvas: React.FC<Props> = ({ imageUrl, annotations }) => {
  return (
    <div className="relative border rounded-lg overflow-hidden bg-muted aspect-video flex items-center justify-center">
      {imageUrl ? (
        <div className="relative w-full h-full">
          <img 
            src={imageUrl} 
            alt="Detection target" 
            className="w-full h-full object-contain"
          />
          {annotations.map((ann, i) => {
            const { x_center, y_center, width, height } = ann.data;
            // Convert normalized to percentage
            const style: React.CSSProperties = {
              left: `${(x_center - width / 2) * 100}%`,
              top: `${(y_center - height / 2) * 100}%`,
              width: `${width * 100}%`,
              height: `${height * 100}%`,
              border: '2px solid #ef4444',
              position: 'absolute',
              pointerEvents: 'none',
            };
            
            return (
              <div key={i} style={style}>
                <span className="absolute -top-6 left-0 bg-red-500 text-white text-[10px] px-1 rounded">
                  ID: {ann.class_id} ({Math.round(ann.confidence * 100)}%)
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-muted-foreground">Nenhuma imagem carregada</p>
      )}
    </div>
  );
};
