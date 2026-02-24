import os
import zipfile
from typing import List, Dict
import io

class YOLOExporter:
    @staticmethod
    def to_txt(annotations: List[dict]) -> str:
        lines = []
        for ann in annotations:
            data = ann["data"]
            # YOLO Format: <class_id> <x_center> <y_center> <width> <height>
            line = f"{ann['class_id']} {data['x_center']} {data['y_center']} {data['width']} {data['height']}"
            lines.append(line)
        return "\n".join(lines)

    @classmethod
    def create_zip(cls, images_dir: str, annotations_map: dict) -> io.BytesIO:
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, "a", zipfile.ZIP_DEFLATED, False) as zip_file:
            for filename, annotations in annotations_map.items():
                # Add Image
                img_path = os.path.join(images_dir, filename)
                if os.path.exists(img_path):
                    zip_file.write(img_path, f"images/{filename}")
                
                # Add Label (.txt)
                label_filename = os.path.splitext(filename)[0] + ".txt"
                label_content = cls.to_txt(annotations)
                zip_file.writestr(f"labels/{label_filename}", label_content)
                
        zip_buffer.seek(0)
        return zip_buffer
