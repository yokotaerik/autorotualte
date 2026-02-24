import React from 'react';

interface Annotation {
  class_id: number;
  confidence: number;
  data: any;
}

interface Props {
  imageUrl: string;
  annotations: Annotation[];
  type: "classification" | "detection" | "segmentation";
}

export const AnnotationCanvas: React.FC<Props> = ({ imageUrl, annotations, type }) => {
  return (
    <div className="relative border rounded-lg overflow-hidden bg-muted aspect-video flex items-center justify-center">
      {imageUrl ? (
        <div className="relative w-full h-full">
          <img 
            src={imageUrl} 
            alt="Target" 
            className="w-full h-full object-contain"
          />
          
          {/* Overlay para Desenhos (SVG para Polígonos e BBoxes) */}
          <svg 
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100" 
            preserveAspectRatio="none"
          >
            {annotations.map((ann, i) => {
              if (type === 'detection') {
                const { x_center, y_center, width, height } = ann.data;
                return (
                  <rect
                    key={i}
                    x={(x_center - width / 2) * 100}
                    y={(y_center - height / 2) * 100}
                    width={width * 100}
                    height={height * 100}
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="0.5"
                  />
                );
              }
              
              if (type === 'segmentation' && ann.data.polygon) {
                const points = ann.data.polygon
                  .map((p: number[]) => `${p[0] * 100},${p[1] * 100}`)
                  .join(' ');
                return (
                  <polygon
                    key={i}
                    points={points}
                    fill="rgba(239, 68, 68, 0.3)"
                    stroke="#ef4444"
                    strokeWidth="0.2"
                  />
                );
              }
              return null;
            })}
          </svg>

          {/* Labels de Texto */}
          {annotations.map((ann, i) => {
            if (type === 'classification') {
              return (
                <div key={i} className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-1 rounded shadow-lg">
                  <span className="font-bold text-lg">{ann.data.class_name}</span>
                  <span className="ml-2 opacity-80">({Math.round(ann.confidence * 100)}%)</span>
                </div>
              );
            }
            
            if (type === 'detection') {
                const { x_center, y_center, width, height } = ann.data;
                return (
                  <div 
                    key={i} 
                    className="absolute text-[10px] bg-red-500 text-white px-1 rounded pointer-events-none"
                    style={{
                        left: `${(x_center - width / 2) * 100}%`,
                        top: `${(y_center - height / 2) * 100 - 2}%`,
                    }}
                  >
                    ID: {ann.class_id}
                  </div>
                );
            }
            return null;
          })}
        </div>
      ) : (
        <p className="text-muted-foreground">Nenhuma imagem carregada</p>
      )}
    </div>
  );
};
