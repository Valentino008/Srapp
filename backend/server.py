from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import base64
import io
from PIL import Image

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
db_name = os.environ.get('DB_NAME', 'srapp_database')
print(f"[INIT] Connecting to MongoDB: {mongo_url}")
print(f"[INIT] Using database: {db_name}")
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'srapp-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    role: str = "editor"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = "editor"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    order: int = 0
    is_active: bool = True
    name_en: str
    name_id: str
    description_en: Optional[str] = None
    description_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    slug: str
    order: int = 0
    is_active: bool = True
    name_en: str
    name_id: str
    description_en: Optional[str] = None
    description_id: Optional[str] = None

class ProductImage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    url: str
    sort: int = 0
    alt_en: Optional[str] = None
    alt_id: Optional[str] = None

class ProductSpec(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sort: int = 0
    key_en: str
    key_id: str
    value_en: str
    value_id: str

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    category_id: str
    is_active: bool = True
    is_featured: bool = False
    name_en: str
    name_id: str
    summary_en: Optional[str] = None
    summary_id: Optional[str] = None
    description_en: Optional[str] = None
    description_id: Optional[str] = None
    price_currency: Optional[str] = "IDR"
    price_amount: Optional[float] = None
    images: List[ProductImage] = []
    specs: List[ProductSpec] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    slug: str
    category_id: str
    is_active: bool = True
    is_featured: bool = False
    name_en: str
    name_id: str
    summary_en: Optional[str] = None
    summary_id: Optional[str] = None
    description_en: Optional[str] = None
    description_id: Optional[str] = None
    price_currency: Optional[str] = "IDR"
    price_amount: Optional[float] = None
    images: List[ProductImage] = []
    specs: List[ProductSpec] = []

class Article(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    title_en: str
    title_id: str
    excerpt_en: Optional[str] = None
    excerpt_id: Optional[str] = None
    body_en: Optional[str] = None
    body_id: Optional[str] = None
    cover_url: Optional[str] = None
    category: Optional[str] = None
    tags: List[str] = []
    author: Optional[str] = "Admin"
    published_at: Optional[datetime] = None
    status: str = "draft"
    seo_title_en: Optional[str] = None
    seo_title_id: Optional[str] = None
    seo_desc_en: Optional[str] = None
    seo_desc_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ArticleCreate(BaseModel):
    slug: str
    title_en: str
    title_id: str
    excerpt_en: Optional[str] = None
    excerpt_id: Optional[str] = None
    body_en: Optional[str] = None
    body_id: Optional[str] = None
    cover_url: Optional[str] = None
    category: Optional[str] = None
    tags: List[str] = []
    author: Optional[str] = "Admin"
    published_at: Optional[datetime] = None
    status: str = "draft"
    seo_title_en: Optional[str] = None
    seo_title_id: Optional[str] = None
    seo_desc_en: Optional[str] = None
    seo_desc_id: Optional[str] = None

class PageContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    key: str
    value_en: Any
    value_id: Any
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PageContentUpdate(BaseModel):
    key: str
    value_en: Any
    value_id: Any

# ==================== AUTH UTILITIES ====================

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

async def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(email=user_data.email, role=user_data.role)
    user_doc = user.model_dump()
    user_doc['password_hash'] = get_password_hash(user_data.password)
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    
    await db.users.insert_one(user_doc)
    
    access_token = create_access_token(data={"sub": user.email})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    print(f"[DEBUG] Login attempt for email: {credentials.email}")
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    print(f"[DEBUG] User found: {user_doc is not None}")
    if not user_doc:
        print(f"[DEBUG] User not found: {credentials.email}")
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    print(f"[DEBUG] Verifying password")
    password_valid = verify_password(credentials.password, user_doc['password_hash'])
    print(f"[DEBUG] Password valid: {password_valid}")
    if not password_valid:
        print(f"[DEBUG] Invalid password for: {credentials.email}")
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    print(f"[DEBUG] Login successful for: {credentials.email}")
    user = User(**user_doc)
    access_token = create_access_token(data={"sub": user.email})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== CATEGORY ROUTES ====================

@api_router.get("/categories", response_model=List[Category])
async def get_categories(is_active: Optional[bool] = None):
    query = {}
    if is_active is not None:
        query['is_active'] = is_active
    categories = await db.categories.find(query, {"_id": 0}).sort("order", 1).to_list(1000)
    for cat in categories:
        if isinstance(cat.get('created_at'), str):
            cat['created_at'] = datetime.fromisoformat(cat['created_at'])
        if isinstance(cat.get('updated_at'), str):
            cat['updated_at'] = datetime.fromisoformat(cat['updated_at'])
    return categories

@api_router.get("/categories/{category_id}", response_model=Category)
async def get_category(category_id: str):
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if isinstance(category.get('created_at'), str):
        category['created_at'] = datetime.fromisoformat(category['created_at'])
    if isinstance(category.get('updated_at'), str):
        category['updated_at'] = datetime.fromisoformat(category['updated_at'])
    return Category(**category)

@api_router.post("/categories", response_model=Category)
async def create_category(category_data: CategoryCreate, current_user: User = Depends(get_current_user)):
    existing = await db.categories.find_one({"slug": category_data.slug})
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")
    
    category = Category(**category_data.model_dump())
    doc = category.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.categories.insert_one(doc)
    return category

@api_router.put("/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, category_data: CategoryCreate, current_user: User = Depends(get_current_user)):
    existing = await db.categories.find_one({"id": category_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Category not found")
    
    slug_check = await db.categories.find_one({"slug": category_data.slug, "id": {"$ne": category_id}})
    if slug_check:
        raise HTTPException(status_code=400, detail="Slug already exists")
    
    updated_data = category_data.model_dump()
    updated_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.categories.update_one({"id": category_id}, {"$set": updated_data})
    
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if isinstance(category.get('created_at'), str):
        category['created_at'] = datetime.fromisoformat(category['created_at'])
    if isinstance(category.get('updated_at'), str):
        category['updated_at'] = datetime.fromisoformat(category['updated_at'])
    return Category(**category)

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, current_user: User = Depends(require_admin)):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted successfully"}

# ==================== PRODUCT ROUTES ====================

@api_router.get("/products", response_model=List[Product])
async def get_products(category_id: Optional[str] = None, is_active: Optional[bool] = None, q: Optional[str] = None):
    query = {}
    if category_id:
        query['category_id'] = category_id
    if is_active is not None:
        query['is_active'] = is_active
    if q:
        query['$or'] = [
            {"name_en": {"$regex": q, "$options": "i"}},
            {"name_id": {"$regex": q, "$options": "i"}}
        ]
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    for prod in products:
        if isinstance(prod.get('created_at'), str):
            prod['created_at'] = datetime.fromisoformat(prod['created_at'])
        if isinstance(prod.get('updated_at'), str):
            prod['updated_at'] = datetime.fromisoformat(prod['updated_at'])
    return products

@api_router.get("/products/{product_slug}", response_model=Product)
async def get_product(product_slug: str):
    product = await db.products.find_one({"slug": product_slug}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if isinstance(product.get('created_at'), str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    if isinstance(product.get('updated_at'), str):
        product['updated_at'] = datetime.fromisoformat(product['updated_at'])
    return Product(**product)

@api_router.post("/products", response_model=Product)
async def create_product(product_data: ProductCreate, current_user: User = Depends(get_current_user)):
    existing = await db.products.find_one({"slug": product_data.slug})
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")
    
    product = Product(**product_data.model_dump())
    doc = product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.products.insert_one(doc)
    return product

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product_data: ProductCreate, current_user: User = Depends(get_current_user)):
    existing = await db.products.find_one({"id": product_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    
    slug_check = await db.products.find_one({"slug": product_data.slug, "id": {"$ne": product_id}})
    if slug_check:
        raise HTTPException(status_code=400, detail="Slug already exists")
    
    updated_data = product_data.model_dump()
    updated_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.products.update_one({"id": product_id}, {"$set": updated_data})
    
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if isinstance(product.get('created_at'), str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    if isinstance(product.get('updated_at'), str):
        product['updated_at'] = datetime.fromisoformat(product['updated_at'])
    return Product(**product)

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, current_user: User = Depends(require_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

# ==================== ARTICLE ROUTES ====================

@api_router.get("/articles", response_model=List[Article])
async def get_articles(status: Optional[str] = None, category: Optional[str] = None, q: Optional[str] = None):
    query = {}
    if status:
        query['status'] = status
    if category:
        query['category'] = category
    if q:
        query['$or'] = [
            {"title_en": {"$regex": q, "$options": "i"}},
            {"title_id": {"$regex": q, "$options": "i"}}
        ]
    
    articles = await db.articles.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for art in articles:
        if isinstance(art.get('created_at'), str):
            art['created_at'] = datetime.fromisoformat(art['created_at'])
        if isinstance(art.get('updated_at'), str):
            art['updated_at'] = datetime.fromisoformat(art['updated_at'])
        if art.get('published_at') and isinstance(art.get('published_at'), str):
            art['published_at'] = datetime.fromisoformat(art['published_at'])
    return articles

@api_router.get("/articles/{article_slug}", response_model=Article)
async def get_article(article_slug: str):
    article = await db.articles.find_one({"slug": article_slug}, {"_id": 0})
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    if isinstance(article.get('created_at'), str):
        article['created_at'] = datetime.fromisoformat(article['created_at'])
    if isinstance(article.get('updated_at'), str):
        article['updated_at'] = datetime.fromisoformat(article['updated_at'])
    if article.get('published_at') and isinstance(article.get('published_at'), str):
        article['published_at'] = datetime.fromisoformat(article['published_at'])
    return Article(**article)

@api_router.post("/articles", response_model=Article)
async def create_article(article_data: ArticleCreate, current_user: User = Depends(get_current_user)):
    existing = await db.articles.find_one({"slug": article_data.slug})
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")
    
    article = Article(**article_data.model_dump())
    doc = article.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    if doc.get('published_at'):
        doc['published_at'] = doc['published_at'].isoformat()
    
    await db.articles.insert_one(doc)
    return article

@api_router.put("/articles/{article_id}", response_model=Article)
async def update_article(article_id: str, article_data: ArticleCreate, current_user: User = Depends(get_current_user)):
    existing = await db.articles.find_one({"id": article_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Article not found")
    
    slug_check = await db.articles.find_one({"slug": article_data.slug, "id": {"$ne": article_id}})
    if slug_check:
        raise HTTPException(status_code=400, detail="Slug already exists")
    
    updated_data = article_data.model_dump()
    updated_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    if updated_data.get('published_at'):
        updated_data['published_at'] = updated_data['published_at'].isoformat()
    
    await db.articles.update_one({"id": article_id}, {"$set": updated_data})
    
    article = await db.articles.find_one({"id": article_id}, {"_id": 0})
    if isinstance(article.get('created_at'), str):
        article['created_at'] = datetime.fromisoformat(article['created_at'])
    if isinstance(article.get('updated_at'), str):
        article['updated_at'] = datetime.fromisoformat(article['updated_at'])
    if article.get('published_at') and isinstance(article.get('published_at'), str):
        article['published_at'] = datetime.fromisoformat(article['published_at'])
    return Article(**article)

@api_router.delete("/articles/{article_id}")
async def delete_article(article_id: str, current_user: User = Depends(require_admin)):
    result = await db.articles.delete_one({"id": article_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Article not found")
    return {"message": "Article deleted successfully"}

# ==================== PAGE CONTENT ROUTES ====================

@api_router.get("/page-content", response_model=List[PageContent])
async def get_page_contents():
    contents = await db.page_contents.find({}, {"_id": 0}).to_list(1000)
    for content in contents:
        if isinstance(content.get('updated_at'), str):
            content['updated_at'] = datetime.fromisoformat(content['updated_at'])
    return contents

@api_router.get("/page-content/{key}", response_model=PageContent)
async def get_page_content(key: str):
    content = await db.page_contents.find_one({"key": key}, {"_id": 0})
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    if isinstance(content.get('updated_at'), str):
        content['updated_at'] = datetime.fromisoformat(content['updated_at'])
    return PageContent(**content)

@api_router.put("/page-content/{key}", response_model=PageContent)
async def update_page_content(key: str, content_data: PageContentUpdate, current_user: User = Depends(get_current_user)):
    existing = await db.page_contents.find_one({"key": key})
    
    if existing:
        updated_data = content_data.model_dump()
        updated_data['updated_at'] = datetime.now(timezone.utc).isoformat()
        await db.page_contents.update_one({"key": key}, {"$set": updated_data})
    else:
        content = PageContent(**content_data.model_dump())
        doc = content.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.page_contents.insert_one(doc)
    
    content = await db.page_contents.find_one({"key": key}, {"_id": 0})
    if isinstance(content.get('updated_at'), str):
        content['updated_at'] = datetime.fromisoformat(content['updated_at'])
    return PageContent(**content)

# ==================== IMAGE UPLOAD ====================

@api_router.post("/upload-image")
async def upload_image(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    contents = await file.read()
    
    try:
        image = Image.open(io.BytesIO(contents))
        
        if image.mode in ("RGBA", "LA", "P"):
            image = image.convert("RGB")
        
        max_width = 1920
        if image.width > max_width:
            ratio = max_width / image.width
            new_size = (max_width, int(image.height * ratio))
            image = image.resize(new_size, Image.LANCZOS)
        
        buffered = io.BytesIO()
        image.save(buffered, format="JPEG", quality=85)
        img_str = base64.b64encode(buffered.getvalue()).decode()
        
        return {
            "url": f"data:image/jpeg;base64,{img_str}",
            "filename": file.filename
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
