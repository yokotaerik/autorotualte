from abc import ABC, abstractmethod
from typing import Any, List

class BaseModelAdapter(ABC):
    @abstractmethod
    def load(self, path: str):
        pass

    @abstractmethod
    def predict(self, image: Any) -> List[dict]:
        pass

    @abstractmethod
    def format_output(self, raw_output: Any) -> List[dict]:
        pass
