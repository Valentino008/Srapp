import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime, timezone
import uuid
import os

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'srapp_database')
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

async def seed_database():
    print("Seeding database...")
    
    # Clear existing data
    await db.users.delete_many({})
    await db.categories.delete_many({})
    await db.products.delete_many({})
    await db.articles.delete_many({})
    await db.page_contents.delete_many({})
    
    # Create admin user
    admin_user = {
        "id": str(uuid.uuid4()),
        "email": "admin@srapp.com",
        "password_hash": pwd_context.hash("admin123"),
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_user)
    print("✓ Admin user created: admin@srapp.com / admin123")
    
    # Create categories
    categories = [
        {
            "id": str(uuid.uuid4()),
            "slug": "photo-paper",
            "order": 1,
            "is_active": True,
            "name_en": "Photo Paper",
            "name_id": "Kertas Foto",
            "description_en": "High-quality photo printing paper",
            "description_id": "Kertas foto berkualitas tinggi",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "inkjet-paper",
            "order": 2,
            "is_active": True,
            "name_en": "Inkjet Paper",
            "name_id": "Kertas Inkjet",
            "description_en": "Premium inkjet printing paper",
            "description_id": "Kertas inkjet premium",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for cat in categories:
        await db.categories.insert_one(cat)
    print(f"✓ {len(categories)} categories created")
    
    # Create products
    products = []
    for i in range(6):
        cat_id = categories[i % 2]["id"]
        product = {
            "id": str(uuid.uuid4()),
            "slug": f"product-{i+1}",
            "category_id": cat_id,
            "is_active": True,
            "is_featured": i < 3,
            "name_en": f"SRAPP Product {i+1}",
            "name_id": f"Produk SRAPP {i+1}",
            "summary_en": f"High-quality product for professional printing needs",
            "summary_id": f"Produk berkualitas tinggi untuk kebutuhan cetak profesional",
            "description_en": f"This is a premium product designed for professionals. It offers excellent quality and durability for all your printing needs.",
            "description_id": f"Ini adalah produk premium yang dirancang untuk profesional. Menawarkan kualitas dan daya tahan luar biasa untuk semua kebutuhan cetak Anda.",
            "price_currency": "IDR",
            "price_amount": 150000 + (i * 50000),
            "images": [
                {
                    "id": str(uuid.uuid4()),
                    "url": f"https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=800&h=600&fit=crop&q=80",
                    "sort": 0,
                    "alt_en": f"Product {i+1} main image",
                    "alt_id": f"Gambar utama produk {i+1}"
                },
                {
                    "id": str(uuid.uuid4()),
                    "url": f"https://images.unsplash.com/photo-1586864387634-794da2c97c0f?w=800&h=600&fit=crop&q=80",
                    "sort": 1,
                    "alt_en": f"Product {i+1} detail",
                    "alt_id": f"Detail produk {i+1}"
                },
                {
                    "id": str(uuid.uuid4()),
                    "url": f"https://images.unsplash.com/photo-1544306094-e2dcf9479da3?w=800&h=600&fit=crop&q=80",
                    "sort": 2,
                    "alt_en": f"Product {i+1} usage",
                    "alt_id": f"Penggunaan produk {i+1}"
                }
            ],
            "specs": [
                {
                    "id": str(uuid.uuid4()),
                    "sort": 0,
                    "key_en": "Size",
                    "key_id": "Ukuran",
                    "value_en": "A4 (210 x 297 mm)",
                    "value_id": "A4 (210 x 297 mm)"
                },
                {
                    "id": str(uuid.uuid4()),
                    "sort": 1,
                    "key_en": "Weight",
                    "key_id": "Berat",
                    "value_en": "200 gsm",
                    "value_id": "200 gsm"
                },
                {
                    "id": str(uuid.uuid4()),
                    "sort": 2,
                    "key_en": "Finish",
                    "key_id": "Finishing",
                    "value_en": "Glossy",
                    "value_id": "Glossy"
                },
                {
                    "id": str(uuid.uuid4()),
                    "sort": 3,
                    "key_en": "Sheets",
                    "key_id": "Lembar",
                    "value_en": "100 sheets/pack",
                    "value_id": "100 lembar/pak"
                },
                {
                    "id": str(uuid.uuid4()),
                    "sort": 4,
                    "key_en": "Compatibility",
                    "key_id": "Kompatibilitas",
                    "value_en": "All inkjet printers",
                    "value_id": "Semua printer inkjet"
                }
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        products.append(product)
        await db.products.insert_one(product)
    
    print(f"✓ {len(products)} products created")
    
    # Create articles
    articles = [
        {
            "id": str(uuid.uuid4()),
            "slug": "choosing-right-photo-paper",
            "title_en": "Choosing the Right Photo Paper for Your Prints",
            "title_id": "Memilih Kertas Foto yang Tepat untuk Cetakan Anda",
            "excerpt_en": "Learn how to select the perfect photo paper for stunning prints",
            "excerpt_id": "Pelajari cara memilih kertas foto yang sempurna untuk hasil cetak menawan",
            "body_en": "<p>Choosing the right photo paper is crucial for achieving professional-quality prints. In this guide, we'll explore different types of photo paper and their best uses.</p><h2>Types of Photo Paper</h2><p>There are several types of photo paper available, including glossy, matte, and satin finishes. Each has its own advantages...</p>",
            "body_id": "<p>Memilih kertas foto yang tepat sangat penting untuk menghasilkan cetakan berkualitas profesional. Dalam panduan ini, kami akan menjelajahi berbagai jenis kertas foto dan penggunaan terbaiknya.</p><h2>Jenis-jenis Kertas Foto</h2><p>Ada beberapa jenis kertas foto yang tersedia, termasuk finishing glossy, matte, dan satin. Masing-masing memiliki keunggulan...</p>",
            "cover_url": "https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=1200&h=600&fit=crop&q=80",
            "category": "Tutorial",
            "tags": ["photo paper", "printing", "guide"],
            "author": "Admin",
            "published_at": datetime.now(timezone.utc).isoformat(),
            "status": "published",
            "seo_title_en": "Guide to Choosing Photo Paper",
            "seo_title_id": "Panduan Memilih Kertas Foto",
            "seo_desc_en": "Complete guide on selecting the right photo paper for your printing needs",
            "seo_desc_id": "Panduan lengkap memilih kertas foto yang tepat untuk kebutuhan cetak Anda",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "professional-printing-tips",
            "title_en": "Professional Printing Tips and Tricks",
            "title_id": "Tips dan Trik Mencetak Profesional",
            "excerpt_en": "Master the art of professional printing with these expert tips",
            "excerpt_id": "Kuasai seni mencetak profesional dengan tips ahli ini",
            "body_en": "<p>Professional printing requires attention to detail and the right techniques. Here are our top tips...</p>",
            "body_id": "<p>Mencetak secara profesional memerlukan perhatian terhadap detail dan teknik yang tepat. Berikut tips terbaik kami...</p>",
            "cover_url": "https://images.unsplash.com/photo-1586864387634-794da2c97c0f?w=1200&h=600&fit=crop&q=80",
            "category": "Tips",
            "tags": ["printing", "professional", "tips"],
            "author": "Admin",
            "published_at": datetime.now(timezone.utc).isoformat(),
            "status": "published",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "understanding-paper-gsm",
            "title_en": "Understanding Paper GSM and Quality",
            "title_id": "Memahami GSM Kertas dan Kualitasnya",
            "excerpt_en": "What does GSM mean and how does it affect your prints?",
            "excerpt_id": "Apa arti GSM dan bagaimana pengaruhnya pada cetakan Anda?",
            "body_en": "<p>GSM (grams per square meter) is a key indicator of paper quality...</p>",
            "body_id": "<p>GSM (gram per meter persegi) adalah indikator kunci kualitas kertas...</p>",
            "cover_url": "https://images.unsplash.com/photo-1544306094-e2dcf9479da3?w=1200&h=600&fit=crop&q=80",
            "category": "Knowledge",
            "tags": ["gsm", "paper quality", "guide"],
            "author": "Admin",
            "published_at": datetime.now(timezone.utc).isoformat(),
            "status": "published",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "best-practices-photo-storage",
            "title_en": "Best Practices for Photo Storage",
            "title_id": "Praktik Terbaik untuk Penyimpanan Foto",
            "excerpt_en": "Keep your printed photos looking great for years",
            "excerpt_id": "Jaga foto cetakan Anda tetap terlihat bagus selama bertahun-tahun",
            "body_en": "<p>Proper storage is essential for preserving your printed photos...</p>",
            "body_id": "<p>Penyimpanan yang tepat sangat penting untuk menjaga foto cetakan Anda...</p>",
            "cover_url": "https://images.unsplash.com/photo-1517842693364-e03f4b08c6e8?w=1200&h=600&fit=crop&q=80",
            "category": "Tips",
            "tags": ["storage", "preservation", "photos"],
            "author": "Admin",
            "published_at": datetime.now(timezone.utc).isoformat(),
            "status": "published",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "color-management-printing",
            "title_en": "Color Management in Professional Printing",
            "title_id": "Manajemen Warna dalam Pencetakan Profesional",
            "excerpt_en": "Achieve accurate colors in your prints every time",
            "excerpt_id": "Dapatkan warna yang akurat pada cetakan Anda setiap saat",
            "body_en": "<p>Color management is crucial for consistent, accurate prints...</p>",
            "body_id": "<p>Manajemen warna sangat penting untuk hasil cetak yang konsisten dan akurat...</p>",
            "cover_url": "https://images.unsplash.com/photo-1607890493361-c3f933e0ffc0?w=1200&h=600&fit=crop&q=80",
            "category": "Advanced",
            "tags": ["color", "calibration", "professional"],
            "author": "Admin",
            "published_at": datetime.now(timezone.utc).isoformat(),
            "status": "published",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "slug": "new-product-launch-2024",
            "title_en": "New Product Launch 2024",
            "title_id": "Peluncuran Produk Baru 2024",
            "excerpt_en": "Introducing our latest innovation in photo paper technology",
            "excerpt_id": "Memperkenalkan inovasi terbaru kami dalam teknologi kertas foto",
            "body_en": "<p>We're excited to announce our newest product line...</p>",
            "body_id": "<p>Kami dengan senang hati mengumumkan lini produk terbaru kami...</p>",
            "cover_url": "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1200&h=600&fit=crop&q=80",
            "category": "News",
            "tags": ["launch", "new product", "2024"],
            "author": "Admin",
            "published_at": datetime.now(timezone.utc).isoformat(),
            "status": "published",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for article in articles:
        await db.articles.insert_one(article)
    
    print(f"✓ {len(articles)} articles created")
    
    # Create page contents
    page_contents = [
        {
            "id": str(uuid.uuid4()),
            "key": "hero_headline",
            "value_en": "Premium Photo Paper Solutions",
            "value_id": "Solusi Kertas Foto Premium",
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "key": "hero_subtext",
            "value_en": "Professional quality paper products for all your printing needs",
            "value_id": "Produk kertas berkualitas profesional untuk semua kebutuhan cetak Anda",
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "key": "hero_cta",
            "value_en": "Explore Products",
            "value_id": "Jelajahi Produk",
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "key": "guarantee_items",
            "value_en": [
                {"icon": "shield-check", "title": "Quality Guaranteed", "text": "100% satisfaction guaranteed"},
                {"icon": "truck", "title": "Fast Delivery", "text": "Quick and reliable shipping"},
                {"icon": "award", "title": "Certified Products", "text": "ISO certified quality"}
            ],
            "value_id": [
                {"icon": "shield-check", "title": "Kualitas Terjamin", "text": "Garansi kepuasan 100%"},
                {"icon": "truck", "title": "Pengiriman Cepat", "text": "Pengiriman cepat dan andal"},
                {"icon": "award", "title": "Produk Bersertifikat", "text": "Kualitas bersertifikat ISO"}
            ],
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "key": "contact_info",
            "value_en": {
                "company": "SRAPP Photo Products",
                "address": "Jakarta, Indonesia",
                "phone": "+62 21 1234 5678",
                "email": "info@srapp.com",
                "whatsapp": "https://wa.me/6281234567890"
            },
            "value_id": {
                "company": "SRAPP Produk Foto",
                "address": "Jakarta, Indonesia",
                "phone": "+62 21 1234 5678",
                "email": "info@srapp.com",
                "whatsapp": "https://wa.me/6281234567890"
            },
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    for content in page_contents:
        await db.page_contents.insert_one(content)
    
    print(f"✓ {len(page_contents)} page contents created")
    print("\\n✓ Database seeded successfully!")
    print("\\nLogin credentials:")
    print("  Email: admin@srapp.com")
    print("  Password: admin123")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
