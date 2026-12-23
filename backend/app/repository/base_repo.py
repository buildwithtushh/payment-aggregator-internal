"""Generic SQLAlchemy BaseRepository for Tier 3 (Data Access Layer)."""

from typing import Generic, List, Optional, Type, TypeVar
from sqlalchemy.orm import Session

ModelType = TypeVar("ModelType")


class BaseRepository(Generic[ModelType]):
    """Provides reusable CRUD operations over a SQLAlchemy session."""

    def __init__(self, db: Session, model: Type[ModelType]):
        self.db = db
        self.model = model

    def get_by_pk(self, pk_column, value) -> Optional[ModelType]:
        return self.db.query(self.model).filter(pk_column == value).first()

    def list_all(self, order_by=None, limit: Optional[int] = None) -> List[ModelType]:
        query = self.db.query(self.model)
        if order_by is not None:
            query = query.order_by(order_by)
        if limit is not None:
            query = query.limit(limit)
        return query.all()

    def add(self, entity: ModelType, commit: bool = True) -> ModelType:
        self.db.add(entity)
        if commit:
            self.db.commit()
            self.db.refresh(entity)
        return entity

    def update(self, entity: ModelType, data: dict, commit: bool = True) -> ModelType:
        for key, value in data.items():
            if hasattr(entity, key):
                setattr(entity, key, value)
        if commit:
            self.db.commit()
            self.db.refresh(entity)
        return entity

    def delete(self, entity: ModelType, commit: bool = True) -> None:
        self.db.delete(entity)
        if commit:
            self.db.commit()

    def commit(self) -> None:
        self.db.commit()

    def rollback(self) -> None:
        self.db.rollback()
