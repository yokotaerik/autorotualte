from enum import Enum
from sqlalchemy import Column, Integer, String, JSON, ForeignKey, Enum as SQLEnum, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship

Base = declarative_base()

class AnnotationType(Enum):
    CLASSIFICATION = "classification"
    DETECTION = "detection"
    SEGMENTATION = "segmentation"

class ImageStatus(Enum):
    PENDING = "pending"
    REVIEWED = "reviewed"
    APPROVED = "approved"

class Dataset(Base):
    __tablename__ = "datasets"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    version = Column(Integer, default=1)

class Image(Base):
    __tablename__ = "images"
    id = Column(Integer, primary_key=True)
    path = Column(String)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    status = Column(SQLEnum(ImageStatus), default=ImageStatus.PENDING)
    
    annotations = relationship("Annotation", back_populates="image")

class Annotation(Base):
    __tablename__ = "annotations"
    id = Column(Integer, primary_key=True)
    image_id = Column(Integer, ForeignKey("images.id"))
    type = Column(SQLEnum(AnnotationType))
    class_id = Column(Integer)
    confidence = Column(Float)
    data = Column(JSON)  # Onde a mágica acontece (bbox, polygons, etc)

    image = relationship("Image", back_populates="annotations")
