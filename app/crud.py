from sqlalchemy.orm import Session
from sqlalchemy import select
from . import models, schemas


def create_student(db: Session, student: schemas.StudentCreate) -> models.Student:
    obj = models.Student(**student.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def get_student(db: Session, student_id: int) -> models.Student | None:
    return db.get(models.Student, student_id)


def get_student_by_email(db: Session, email: str) -> models.Student | None:
    stmt = select(models.Student).where(models.Student.email == email)
    return db.execute(stmt).scalar_one_or_none()


def list_students(db: Session, skip: int = 0, limit: int = 50) -> list[models.Student]:
    stmt = select(models.Student).offset(skip).limit(limit)
    return list(db.execute(stmt).scalars())


def update_student(
    db: Session, student_id: int, data: schemas.StudentUpdate
) -> models.Student | None:
    obj = db.get(models.Student, student_id)
    if not obj:
        return None
    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(obj, key, value)
    db.commit()
    db.refresh(obj)
    return obj


def delete_student(db: Session, student_id: int) -> bool:
    obj = db.get(models.Student, student_id)
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True
