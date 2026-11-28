#!/usr/bin/env python3
"""
Seed Marketplace Data Script (Python/SQLAlchemy)

Creates 15 high-ticket freelance projects ($300–$2,500 budgets)
and 15 vetted freelancer profiles with skills, portfolio, ratings.

Run with: python scripts/seed_marketplace.py
"""

import os
import sys
import random
from datetime import datetime, timezone, timedelta
from faker import Faker
from passlib.context import CryptContext

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from app.core.database import SessionLocal, engine
from app.models.user import User, UserRole, UserPlan, UserStatus
from app.models.project import Project, ProjectStatus
from app.models.bid import Bid, BidStatus

fake = Faker()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Categories for high-ticket projects
CATEGORIES = [
    {"name": "WebGL & Creative Coding", "slug": "webgl", "skills": ["Three.js", "WebGL", "GLSL", "Canvas API", "GSAP", "React Three Fiber"]},
    {"name": "AI Bots & Automation", "slug": "ai-bots", "skills": ["Python", "LangChain", "OpenAI API", "Anthropic API", "Vector DBs", "RAG", "Prompt Engineering"]},
    {"name": "UI/UX Design", "slug": "ui-ux", "skills": ["Figma", "Framer", "Prototyping", "Design Systems", "User Research", "Accessibility"]},
    {"name": "SaaS Development", "slug": "saas", "skills": ["React", "Next.js", "TypeScript", "PostgreSQL", "Prisma", "Stripe", "AWS", "Docker"]},
    {"name": "Video Editing & Motion", "slug": "video", "skills": ["After Effects", "Premiere Pro", "DaVinci Resolve", "Cinema 4D", "Motion Design", "Color Grading"]},
    {"name": "3D & Animation", "slug": "3d-animation", "skills": ["Blender", "Cinema 4D", "Maya", "Houdini", "Substance Painter", "Unreal Engine"]},
]

# Project templates by category
PROJECT_TEMPLATES = {
    "webgl": [
        {"title": "Interactive 3D Product Configurator for Luxury Brand", "budget_min": 1500, "budget_max": 2500, "duration": 30},
        {"title": "WebGL Data Visualization Dashboard for FinTech", "budget_min": 1200, "budget_max": 2000, "duration": 25},
        {"title": "Immersive WebGL Landing Page with Scroll Animations", "budget_min": 800, "budget_max": 1500, "duration": 20},
        {"title": "Real-time 3D Collaboration Canvas for Design Teams", "budget_min": 2000, "budget_max": 2500, "duration": 40},
    ],
    "ai-bots": [
        {"title": "Multi-Agent AI Research Assistant with RAG Pipeline", "budget_min": 1800, "budget_max": 2500, "duration": 35},
        {"title": "Discord/Slack Bot with LLM Integration & Memory", "budget_min": 600, "budget_max": 1200, "duration": 15},
        {"title": "Automated Content Generation Pipeline (Blog/Social)", "budget_min": 800, "budget_max": 1500, "duration": 20},
        {"title": "AI Code Review Agent with GitHub Integration", "budget_min": 1200, "budget_max": 2000, "duration": 25},
    ],
    "ui-ux": [
        {"title": "Complete Design System for B2B SaaS Platform", "budget_min": 1500, "budget_max": 2500, "duration": 30},
        {"title": "End-to-End UX Audit & Redesign for E-commerce", "budget_min": 1000, "budget_max": 1800, "duration": 25},
        {"title": "Interactive Prototype for Mobile App (Figma/Framer)", "budget_min": 500, "budget_max": 1200, "duration": 15},
        {"title": "Dashboard UI Kit with Dark/Light Themes & Components", "budget_min": 800, "budget_max": 1500, "duration": 20},
    ],
    "saas": [
        {"title": "Multi-tenant SaaS Starter with Billing & Auth", "budget_min": 2000, "budget_max": 2500, "duration": 45},
        {"title": "Real-time Collaborative Editor (Notion-style)", "budget_min": 1800, "budget_max": 2500, "duration": 40},
        {"title": "Analytics Dashboard with Custom Report Builder", "budget_min": 1200, "budget_max": 2000, "duration": 30},
        {"title": "API-First Headless CMS with Webhooks & Plugins", "budget_min": 1500, "budget_max": 2200, "duration": 35},
    ],
    "video": [
        {"title": "Product Launch Video with 3D Motion Graphics", "budget_min": 1500, "budget_max": 2500, "duration": 20},
        {"title": "Explainer Video Series for SaaS (5 Episodes)", "budget_min": 1000, "budget_max": 1800, "duration": 25},
        {"title": "Social Media Video Package (30 Short-form Videos)", "budget_min": 600, "budget_max": 1200, "duration": 15},
        {"title": "Corporate Brand Film with Cinematic Color Grade", "budget_min": 1200, "budget_max": 2000, "duration": 30},
    ],
    "3d-animation": [
        {"title": "Photorealistic Product 3D Render for Marketing", "budget_min": 800, "budget_max": 1500, "duration": 20},
        {"title": "Character Animation for Game/Interactive Experience", "budget_min": 1500, "budget_max": 2500, "duration": 35},
        {"title": "Architectural Visualization Walkthrough (Unreal)", "budget_min": 1800, "budget_max": 2500, "duration": 30},
        {"title": "3D Asset Pack for Web/AR (Optimized GLTF)", "budget_min": 600, "budget_max": 1200, "duration": 15},
    ],
}

EXPERIENCE_LEVELS = ["junior", "mid", "senior", "expert"]
ENGLISH_LEVELS = ["fluent", "native", "professional"]
AVAILABILITY = ["full-time", "part-time", "contract", "open"]


def get_random_item(arr):
    return arr[random.randint(0, len(arr) - 1)]


def get_random_items(arr, count):
    shuffled = arr.copy()
    random.shuffle(shuffled)
    return shuffled[:count]


def random_budget(min_val, max_val):
    base = random.randint(min_val, max_val)
    range_val = random.randint(0, 500)
    return {"min": base, "max": base + range_val}


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def seed_freelancers(db, count=15):
    print("🌱 Seeding 15 vetted freelancers...")
    freelancers = []

    for i in range(count):
        category = get_random_item(CATEGORIES)
        skills = get_random_items(category["skills"], random.randint(4, 6))
        additional_skills = get_random_items(
            [s for c in CATEGORIES for s in c["skills"] if s not in skills],
            random.randint(2, 4)
        )
        all_skills = skills + additional_skills

        experience_level = get_random_item(EXPERIENCE_LEVELS)
        if experience_level == "expert":
            hourly_rate = random.randint(150, 300)
        elif experience_level == "senior":
            hourly_rate = random.randint(100, 180)
        elif experience_level == "mid":
            hourly_rate = random.randint(60, 120)
        else:
            hourly_rate = random.randint(30, 80)

        rating = round(random.uniform(4.5, 5.0), 1)
        reviews_count = random.randint(12, 80)
        completed_projects = random.randint(15, 120)

        freelancer = User(
            email=fake.unique.email(),
            hashed_password=hash_password("freelancer123"),
            full_name=fake.name(),
            bio=fake.paragraphs(2, "\n\n"),
            location=f"{fake.city()}, {fake.country()}",
            website=fake.url(),
            skills=all_skills,
            hourly_rate=hourly_rate * 100,  # stored in cents
            availability=get_random_item(AVAILABILITY),
            role=UserRole.FREELANCER,
            plan=UserPlan.PRO,
            is_active=True,
            is_verified=True,
            email_verified_at=datetime.now(timezone.utc),
            rating=rating,
            reviews_count=reviews_count,
            completed_projects=completed_projects,
            balance_cents=random.randint(0, 500000),
            pending_balance_cents=random.randint(0, 100000),
        )

        db.add(freelancer)
        freelancers.append(freelancer)
        print(f"  ✓ Created freelancer: {freelancer.full_name} ({category['name']}) - ${hourly_rate}/hr, ⭐ {rating}")

    db.flush()
    return freelancers


def seed_clients(db, count=5):
    print("🌱 Seeding client users...")
    clients = []

    for i in range(count):
        client = User(
            email=fake.unique.email(),
            hashed_password=hash_password("client123"),
            full_name=fake.name(),
            bio=fake.paragraph(1),
            location=f"{fake.city()}, {fake.country()}",
            role=UserRole.CLIENT,
            plan=UserPlan.STARTER,
            is_active=True,
            is_verified=True,
            email_verified_at=datetime.now(timezone.utc),
            rating=0.0,
            reviews_count=0,
            completed_projects=0,
            balance_cents=random.randint(500000, 5000000),
            pending_balance_cents=0,
        )

        db.add(client)
        clients.append(client)

    db.flush()
    return clients


def seed_projects(db, freelancers, clients, count=15):
    print("\n🌱 Seeding 15 high-ticket projects...")
    projects = []
    project_index = 0

    for category in CATEGORIES:
        templates = PROJECT_TEMPLATES[category["slug"]]
        projects_per_category = random.randint(2, 3)

        for _ in range(projects_per_category):
            if project_index >= count:
                break

            template = get_random_item(templates)
            budget = random_budget(template["budget_min"], template["budget_max"])
            client = get_random_item(clients)
            freelancer = get_random_item(freelancers)

            statuses = [ProjectStatus.OPEN, ProjectStatus.IN_PROGRESS, ProjectStatus.COMPLETED]
            status = get_random_item(statuses)

            deadline_days = random.randint(14, 60)
            deadline = datetime.now(timezone.utc) + timedelta(days=deadline_days)

            project = Project(
                client_id=client.id,
                title=template["title"],
                description=fake.paragraphs(3, "\n\n"),
                category=category["name"],
                subcategory=category["slug"],
                tags=get_random_items(category["skills"], random.randint(3, 5)),
                budget_min=budget["min"] * 100,  # cents
                budget_max=budget["max"] * 100,
                is_fixed_price=random.random() < 0.7,
                deadline=deadline,
                estimated_duration_days=template["duration"],
                status=status,
                is_featured=random.random() < 0.3,
                is_urgent=random.random() < 0.2,
                required_skills=get_random_items(category["skills"], random.randint(3, 5)),
                experience_level=get_random_item(EXPERIENCE_LEVELS),
                english_level=get_random_item(ENGLISH_LEVELS),
                views_count=random.randint(50, 500),
                bids_count=0,  # Will update after creating bids
                published_at=fake.date_time_between(start_date="-30d", end_date="now", tzinfo=timezone.utc),
                started_at=None,
                completed_at=None,
            )

            if status != ProjectStatus.OPEN:
                project.started_at = fake.date_time_between(start_date="-20d", end_date="-10d", tzinfo=timezone.utc)
            if status == ProjectStatus.COMPLETED:
                project.completed_at = fake.date_time_between(start_date="-10d", end_date="now", tzinfo=timezone.utc)

            db.add(project)
            db.flush()
            projects.append(project)
            project_index += 1

            print(f"  ✓ Created project: \"{project.title}\" - ${budget['min']}-{budget['max']} ({category['name']})")

    return projects


def seed_bids(db, freelancers, projects):
    print("\n🌱 Seeding bids for projects...")
    total_bids = 0

    for project in projects:
        bid_count = random.randint(3, 8)
        available_freelancers = [f for f in freelancers if f.id != project.client_id]
        bidding_freelancers = get_random_items(available_freelancers, min(bid_count, len(available_freelancers)))

        for bid_freelancer in bidding_freelancers:
            bid_amount = random.randint(
                (project.budget_min // 100) * 80,
                (project.budget_max // 100) * 120
            ) * 100

            bid_statuses = [BidStatus.PENDING, BidStatus.REJECTED, BidStatus.SHORTLISTED, BidStatus.WITHDRAWN]
            if project.selected_freelancer_id == bid_freelancer.id:
                bid_status = BidStatus.ACCEPTED
            else:
                bid_status = get_random_item(bid_statuses)

            bid = Bid(
                project_id=project.id,
                freelancer_id=bid_freelancer.id,
                amount_cents=bid_amount,
                cover_letter=fake.paragraphs(2, "\n\n"),
                proposed_timeline_days=random.randint(
                    max(1, project.estimated_duration_days - 5),
                    project.estimated_duration_days + 10
                ),
                status=bid_status,
            )

            db.add(bid)
            total_bids += 1

        # Update bids_count on project
        project.bids_count = bid_count

        # Set selected freelancer if in progress or completed
        if project.status != ProjectStatus.OPEN:
            project.selected_freelancer_id = get_random_item([f for f in freelancers if f.id != project.client_id]).id

    print(f"  ✓ Created {total_bids} bids across {len(projects)} projects")


def main():
    print("🚀 Starting marketplace seed...\n")

    db = SessionLocal()

    try:
        # Clean existing seed data (users with specific email patterns)
        print("🧹 Cleaning existing seed data...")
        db.query(Bid).delete()
        db.query(Project).delete()
        db.query(User).filter(
            (User.email.like("%freelancer%")) | (User.email.like("%client%"))
        ).delete(synchronize_session=False)
        db.commit()

        freelancers = seed_freelancers(db, 15)
        clients = seed_clients(db, 5)
        projects = seed_projects(db, freelancers, clients, 15)
        seed_bids(db, freelancers, projects)

        db.commit()

        print("\n✅ Seed complete!")
        print(f"   📊 {len(freelancers)} freelancers created")
        print(f"   👥 {len(clients)} clients created")
        print(f"   📋 {len(projects)} projects created")
        print("\n💡 Run with: python scripts/seed_marketplace.py")

    except Exception as e:
        print(f"❌ Seed failed: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()