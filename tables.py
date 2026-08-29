from sqlalchemy import (
    Table,
    Column,
    Integer,
    Float,
    String,
    DateTime,
    MetaData,
    func
)

from database import engine

metadata = MetaData()

readings = Table(
    "readings",
    metadata,

    Column("id", Integer, primary_key=True),

    Column("value", Float, nullable=False),

    Column("memory", Float, nullable=False),

    Column("status", String, nullable=False),

    Column(
        "created_at",
        DateTime,
        server_default=func.now(),
        nullable=False
    )
)