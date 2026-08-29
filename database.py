from sqlalchemy import create_engine

DATABASE_URL = "postgresql+psycopg2://postgres:123456@localhost/health_monitor"

engine = create_engine(DATABASE_URL)