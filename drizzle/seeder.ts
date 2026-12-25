import "dotenv/config";
import { hash } from "bcrypt-ts";
import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { companies, products, users } from "./schema";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL não configurada");
}

const client = postgres(connectionString, {
  max: 1,
  prepare: false,
  ssl: "require",
});

const db = drizzle({ client });

const sampleProducts = [
  {
    name: "Coca-Cola Lata 350ml",
    description: "Refrigerante Coca-Cola original em lata de 350ml",
    images: [],
    purchasePrice: "2.40",
    salePrice: "4.00",
    stockQuantity: 120,
    active: true,
  },
  {
    name: "Coca-Cola 2L",
    description: "Refrigerante Coca-Cola original garrafa PET 2 litros",
    images: [],
    purchasePrice: "7.20",
    salePrice: "10.50",
    stockQuantity: 60,
    active: true,
  },
  {
    name: "Coca-Cola Zero Açúcar Lata 350ml",
    description: "Refrigerante Coca-Cola Zero Açúcar lata 350ml",
    images: [],
    purchasePrice: "2.45",
    salePrice: "4.00",
    stockQuantity: 72,
    active: true,
  },
  {
    name: "Guaraná Antarctica 2L",
    description: "Refrigerante Guaraná Antarctica original PET 2 litros",
    images: [],
    purchasePrice: "6.50",
    salePrice: "9.50",
    stockQuantity: 48,
    active: true,
  },
  {
    name: "Guaraná Antarctica Lata 350ml",
    description: "Refrigerante Guaraná Antarctica original lata 350ml",
    images: [],
    purchasePrice: "2.20",
    salePrice: "3.50",
    stockQuantity: 96,
    active: true,
  },
  {
    name: "Fanta Laranja 2L",
    description: "Refrigerante Fanta sabor Laranja PET 2 litros",
    images: [],
    purchasePrice: "6.30",
    salePrice: "9.00",
    stockQuantity: 36,
    active: true,
  },
  {
    name: "Fanta Uva 2L",
    description: "Refrigerante Fanta sabor Uva PET 2 litros",
    images: [],
    purchasePrice: "6.30",
    salePrice: "9.00",
    stockQuantity: 30,
    active: true,
  },
  {
    name: "Sprite 2L",
    description: "Refrigerante Sprite sabor Limão PET 2 litros",
    images: [],
    purchasePrice: "6.40",
    salePrice: "9.20",
    stockQuantity: 40,
    active: true,
  },
  {
    name: "Refrigerante Idaia Guaraná 2L",
    description: "Refrigerante marca Idaia sabor Guaraná PET 2 litros",
    images: [],
    purchasePrice: "3.20",
    salePrice: "5.50",
    stockQuantity: 84,
    active: true,
  },
  {
    name: "Refrigerante Idaia Laranja 2L",
    description: "Refrigerante marca Idaia sabor Laranja PET 2 litros",
    images: [],
    purchasePrice: "3.20",
    salePrice: "5.50",
    stockQuantity: 60,
    active: true,
  },
  {
    name: "Refrigerante Idaia Limão 2L",
    description: "Refrigerante marca Idaia sabor Limão PET 2 litros",
    images: [],
    purchasePrice: "3.20",
    salePrice: "5.50",
    stockQuantity: 54,
    active: true,
  },
  {
    name: "Refrigerante Idaia Uva 2L",
    description: "Refrigerante marca Idaia sabor Uva PET 2 litros",
    images: [],
    purchasePrice: "3.20",
    salePrice: "5.50",
    stockQuantity: 48,
    active: true,
  },
  {
    name: "Refrigerante Idaia Cola 2L",
    description: "Refrigerante marca Idaia sabor Cola PET 2 litros",
    images: [],
    purchasePrice: "3.30",
    salePrice: "5.50",
    stockQuantity: 66,
    active: true,
  },
  {
    name: "Refrigerante Idaia Abacaxi 2L",
    description: "Refrigerante marca Idaia sabor Abacaxi PET 2 litros",
    images: [],
    purchasePrice: "3.20",
    salePrice: "5.50",
    stockQuantity: 42,
    active: true,
  },
  {
    name: "Refrigerante Idaia Guaraná 600ml",
    description: "Refrigerante marca Idaia sabor Guaraná garrafa 600ml",
    images: [],
    purchasePrice: "1.80",
    salePrice: "3.20",
    stockQuantity: 72,
    active: true,
  },
  {
    name: "Cerveja Skol Lata 350ml",
    description: "Cerveja Skol Pilsen lata 350ml",
    images: [],
    purchasePrice: "2.60",
    salePrice: "4.00",
    stockQuantity: 144,
    active: true,
  },
  {
    name: "Cerveja Skol Latão 473ml",
    description: "Cerveja Skol Pilsen latão 473ml",
    images: [],
    purchasePrice: "3.40",
    salePrice: "5.00",
    stockQuantity: 96,
    active: true,
  },
  {
    name: "Cerveja Skol Fardo 12x350ml",
    description: "Fardo com 12 latas de Cerveja Skol 350ml",
    images: [],
    purchasePrice: "30.00",
    salePrice: "42.00",
    stockQuantity: 25,
    active: true,
  },
  {
    name: "Cerveja Itaipava Lata 350ml",
    description: "Cerveja Itaipava Pilsen lata 350ml",
    images: [],
    purchasePrice: "2.30",
    salePrice: "3.50",
    stockQuantity: 120,
    active: true,
  },
  {
    name: "Cerveja Itaipava Latão 473ml",
    description: "Cerveja Itaipava Pilsen latão 473ml",
    images: [],
    purchasePrice: "3.10",
    salePrice: "4.50",
    stockQuantity: 84,
    active: true,
  },
  {
    name: "Cerveja Itaipava Fardo 12x350ml",
    description: "Fardo com 12 latas de Cerveja Itaipava 350ml",
    images: [],
    purchasePrice: "26.50",
    salePrice: "38.00",
    stockQuantity: 30,
    active: true,
  },
  {
    name: "Pipoca KiQueijo 40g",
    description: "Salgadinho de milho Pipoca KiQueijo pacote 40g",
    images: [],
    purchasePrice: "1.40",
    salePrice: "2.50",
    stockQuantity: 100,
    active: true,
  },
  {
    name: "Pipoca KiQueijo 100g",
    description: "Salgadinho de milho Pipoca KiQueijo pacote grande 100g",
    images: [],
    purchasePrice: "2.80",
    salePrice: "4.50",
    stockQuantity: 65,
    active: true,
  },
  {
    name: "Pipoca KiQueijo Bacon 40g",
    description: "Pipoca KiQueijo sabor Bacon pacote 40g",
    images: [],
    purchasePrice: "1.45",
    salePrice: "2.50",
    stockQuantity: 50,
    active: true,
  },
  {
    name: "Água Sanitária 1L",
    description: "Água sanitária tradicional frasco 1 litro",
    images: [],
    purchasePrice: "2.10",
    salePrice: "3.80",
    stockQuantity: 70,
    active: true,
  },
  {
    name: "Água Sanitária 2L",
    description: "Água sanitária tradicional galão 2 litros",
    images: [],
    purchasePrice: "3.90",
    salePrice: "6.50",
    stockQuantity: 45,
    active: true,
  },
  {
    name: "Água Mineral Sem Gás 500ml",
    description: "Água mineral natural sem gás garrafa 500ml",
    images: [],
    purchasePrice: "0.90",
    salePrice: "2.00",
    stockQuantity: 150,
    active: true,
  },
  {
    name: "Água Mineral Com Gás 500ml",
    description: "Água mineral natural com gás garrafa 500ml",
    images: [],
    purchasePrice: "1.10",
    salePrice: "2.50",
    stockQuantity: 80,
    active: true,
  },
  {
    name: "Detergente Neutro 500ml",
    description: "Detergente líquido neutro frasco 500ml",
    images: [],
    purchasePrice: "1.60",
    salePrice: "2.80",
    stockQuantity: 60,
    active: true,
  },
  {
    name: "Gelo em Cubo Pacote 3kg",
    description: "Saco de gelo filtrado em cubos 3kg",
    images: [],
    purchasePrice: "4.50",
    salePrice: "8.00",
    stockQuantity: 20,
    active: true,
  },
];

async function seed() {
  const adminEmail = "admin@gestor.com";
  const hashedPassword = await hash("admin", 10);

  let [adminUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (!adminUser) {
    [adminUser] = await db
      .insert(users)
      .values({
        name: "admin",
        email: adminEmail,
        passwordHash: hashedPassword,
        role: "admin",
      })
      .returning();

    console.log(`Usuário criado: ${adminUser.email}`);
  } else {
    console.log(`Usuário já existente reutilizado: ${adminUser.email}`);
  }

  let [defaultCompany] = await db
    .select()
    .from(companies)
    .where(eq(companies.userId, adminUser.id))
    .limit(1);

  if (!defaultCompany) {
    [defaultCompany] = await db
      .insert(companies)
      .values({
        userId: adminUser.id,
        name: "Multi Bebidas",
        cnpj: "11646162000118",
        phone: "83999309556",
        email: "contato@distribuidoramatriz.com",
        cep: "58840000",
        street: "Rua Principal",
        district: "Centro",
        number: "100",
        city: "Pombal",
        state: "PB",
      })
      .returning();

    console.log(
      `Distribuidora criada: ${defaultCompany.name} (${defaultCompany.id})`
    );
  } else {
    console.log(
      `Distribuidora já existente reutilizada: ${defaultCompany.name} (${defaultCompany.id})`
    );
  }

  const existingProducts = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.companyId, defaultCompany.id))
    .limit(1);

  if (existingProducts.length === 0) {
    const productsWithTenant = sampleProducts.map((product) => ({
      ...product,
      companyId: defaultCompany.id,
    }));

    console.log(`Inserindo ${productsWithTenant.length} produtos...`);
    await db.insert(products).values(productsWithTenant);
  } else {
    console.log("Produtos já cadastrados para esta distribuidora; inserção ignorada.");
  }

  console.log("Seeder executado com sucesso.");
}

seed()
  .catch((error) => {
    console.error("Erro ao executar seeder:", error);
    process.exit(1);
  })
  .finally(async () => {
    await client.end();
  });