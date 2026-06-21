"""
Run this ONCE after the backend starts, to create the demo user.

Usage:
    cd backend
    source .venv/bin/activate
    python seed.py
"""
import asyncio
import sys


async def seed():
    # Must import AFTER setting up path
    from app.core.config import settings
    from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

    # When running seed.py locally (outside Docker), connect via port 5433
    db_url = settings.DATABASE_URL.replace("@db:", "@localhost:").replace(
        "@localhost:5432", "@localhost:5433"
    )
    print(f"Connecting to: {db_url.split('@')[1]}")

    engine = create_async_engine(db_url, echo=False)

    from app.core.database import Base
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        print("✅ Tables created / verified")

    AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with AsyncSessionLocal() as db:
        from app.models.models import User
        from sqlalchemy import select
        from app.core.security import hash_password

        result = await db.execute(select(User).where(User.email == "demo@estatelink.ng"))
        if result.scalar_one_or_none():
            print("✅ Demo user already exists!")
            print("   Email:    demo@estatelink.ng")
            print("   Password: demo1234")
            await engine.dispose()
            return

        user = User(
            email="demo@estatelink.ng",
            full_name="Demo Agent",
            agency_name="EstateLink Lagos",
            phone="+234 801 000 0000",
            hashed_password=hash_password("demo1234"),
            is_active=True,
        )
        db.add(user)
        await db.commit()
        print("✅ Demo user created!")
        print("   Email:    demo@estatelink.ng")
        print("   Password: demo1234")

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed())
