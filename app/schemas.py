from pydantic import BaseModel, EmailStr, Field, ConfigDict


class StudentBase(BaseModel):
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    email: EmailStr
    age: int | None = Field(default=None, ge=0, le=120)


class StudentCreate(StudentBase):
    pass


class StudentUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=50)
    last_name: str | None = Field(default=None, min_length=1, max_length=50)
    email: EmailStr | None = None
    age: int | None = Field(default=None, ge=0, le=120)


class StudentOut(StudentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
