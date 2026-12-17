CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'customer',verified BOOLEAN DEFAULT false,suspended BOOLEAN DEFAULT false,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS auth_tokens(id SERIAL PRIMARY KEY,user_id INT REFERENCES users ON DELETE CASCADE,type TEXT NOT NULL,token_hash TEXT NOT NULL,expires_at TIMESTAMPTZ NOT NULL);
CREATE INDEX IF NOT EXISTS idx_tokens ON auth_tokens(token_hash);
CREATE TABLE IF NOT EXISTS categories(id SERIAL PRIMARY KEY,name TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS products(id SERIAL PRIMARY KEY,category_id INT REFERENCES categories,name TEXT NOT NULL,description TEXT,price_paise INT NOT NULL CHECK(price_paise>0),discount_pct INT DEFAULT 0 CHECK(discount_pct BETWEEN 0 AND 90),stock INT DEFAULT 0 CHECK(stock>=0),image_url TEXT,created_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_prod_name ON products(lower(name));
CREATE TABLE IF NOT EXISTS orders(id SERIAL PRIMARY KEY,user_id INT REFERENCES users,total_paise INT NOT NULL,status TEXT DEFAULT 'pending',address JSONB NOT NULL,razorpay_order_id TEXT UNIQUE,razorpay_payment_id TEXT UNIQUE,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS order_items(id SERIAL PRIMARY KEY,order_id INT REFERENCES orders ON DELETE CASCADE,product_id INT REFERENCES products,name TEXT,qty INT NOT NULL CHECK(qty>0),price_paise INT NOT NULL);
INSERT INTO categories(name) VALUES('Green tea'),('Black tea'),('Teaware') ON CONFLICT DO NOTHING;
INSERT INTO products(category_id,name,description,price_paise,stock) VALUES
(1,'Nilgiri Sencha','Grassy, bright, grown above 2000m.',49900,50),
(2,'Assam Breakfast','Malty and strong, made for milk.',39900,80),
(3,'Cast-iron Kettle','1.2L tetsubin-style kettle.',349900,15) ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS reviews(id SERIAL PRIMARY KEY,product_id INT REFERENCES products ON DELETE CASCADE,user_id INT REFERENCES users ON DELETE CASCADE,rating INT NOT NULL CHECK(rating BETWEEN 1 AND 5),comment TEXT,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS loyalty_accounts(user_id INT PRIMARY KEY REFERENCES users ON DELETE CASCADE,points INT NOT NULL DEFAULT 0,tier TEXT NOT NULL DEFAULT 'Silver',referral_code TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS loyalty_transactions(id SERIAL PRIMARY KEY,user_id INT REFERENCES users ON DELETE CASCADE,points INT NOT NULL,reason TEXT NOT NULL,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS subscriptions(id SERIAL PRIMARY KEY,user_id INT REFERENCES users ON DELETE CASCADE,plan_name TEXT NOT NULL,cadence TEXT NOT NULL,price_paise INT NOT NULL,status TEXT NOT NULL DEFAULT 'active',next_renewal_at TIMESTAMPTZ NOT NULL,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS gift_cards(id SERIAL PRIMARY KEY,code TEXT UNIQUE NOT NULL,amount_paise INT NOT NULL,balance_paise INT NOT NULL,message TEXT,created_by INT REFERENCES users,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS support_tickets(id SERIAL PRIMARY KEY,user_id INT REFERENCES users,subject TEXT NOT NULL,category TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',admin_reply TEXT,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS audit_logs(id SERIAL PRIMARY KEY,actor_email TEXT NOT NULL,action TEXT NOT NULL,details TEXT,created_at TIMESTAMPTZ DEFAULT now());

CREATE TABLE IF NOT EXISTS consent_log(id SERIAL PRIMARY KEY,user_id INT REFERENCES users ON DELETE SET NULL,anon_id TEXT,version TEXT NOT NULL,preferences BOOLEAN NOT NULL DEFAULT false,analytics BOOLEAN NOT NULL DEFAULT false,marketing BOOLEAN NOT NULL DEFAULT false,created_at TIMESTAMPTZ DEFAULT now());
