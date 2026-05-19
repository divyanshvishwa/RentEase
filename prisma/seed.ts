/* eslint-disable no-console */
import { PrismaClient, Role, ProductStatus } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@rentease.dev" },
    update: {},
    create: {
      email: "admin@rentease.dev",
      name: "Platform Admin",
      role: Role.ADMIN,
      passwordHash,
    },
  });

  const vendor = await prisma.user.upsert({
    where: { email: "vendor@rentease.dev" },
    update: {},
    create: {
      email: "vendor@rentease.dev",
      name: "Acme Furnishings",
      role: Role.VENDOR,
      passwordHash,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@rentease.dev" },
    update: {},
    create: {
      email: "user@rentease.dev",
      name: "Riya Sharma",
      role: Role.USER,
      passwordHash,
    },
  });

  const categories = await Promise.all(
    [
      { name: "Sofas", slug: "sofas" },
      { name: "Beds", slug: "beds" },
      { name: "Refrigerators", slug: "refrigerators" },
      { name: "Washing Machines", slug: "washing-machines" },
      { name: "Televisions", slug: "televisions" },
    ].map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        update: {},
        create: c,
      })
    )
  );

  const productsData = [
    {
      name: "3-Seater Fabric Sofa",
      slug: "3-seater-fabric-sofa",
      description: "Comfortable 3-seater sofa with premium upholstery.",
      basePrice: 199900,
      deposit: 500000,
      stock: 12,
      categorySlug: "sofas",
      tenures: [
        { tenureMonths: 3, price: 599700 },
        { tenureMonths: 6, price: 1099400 },
        { tenureMonths: 12, price: 1999000 },
      ],
    },
    {
      name: "Queen Size Bed with Storage",
      slug: "queen-bed-storage",
      description: "Spacious queen bed with hydraulic storage.",
      basePrice: 249900,
      deposit: 600000,
      stock: 8,
      categorySlug: "beds",
      tenures: [
        { tenureMonths: 3, price: 749700 },
        { tenureMonths: 6, price: 1399400 },
        { tenureMonths: 12, price: 2499000 },
      ],
    },
    {
      name: "265L Double-Door Refrigerator",
      slug: "265l-refrigerator",
      description: "Energy-efficient frost-free refrigerator.",
      basePrice: 149900,
      deposit: 400000,
      stock: 20,
      categorySlug: "refrigerators",
      tenures: [
        { tenureMonths: 3, price: 449700 },
        { tenureMonths: 6, price: 849400 },
        { tenureMonths: 12, price: 1499000 },
      ],
    },
    {
      name: "7kg Front Load Washing Machine",
      slug: "7kg-front-load-washer",
      description: "Inverter front load washing machine with steam wash.",
      basePrice: 179900,
      deposit: 500000,
      stock: 14,
      categorySlug: "washing-machines",
      tenures: [
        { tenureMonths: 3, price: 539700 },
        { tenureMonths: 6, price: 999400 },
        { tenureMonths: 12, price: 1799000 },
      ],
    },
    {
      name: '55" 4K Smart LED TV',
      slug: "55-4k-smart-tv",
      description: "Ultra HD smart TV with HDR and built-in streaming apps.",
      basePrice: 229900,
      deposit: 700000,
      stock: 6,
      categorySlug: "televisions",
      tenures: [
        { tenureMonths: 3, price: 689700 },
        { tenureMonths: 6, price: 1299400 },
        { tenureMonths: 12, price: 2299000 },
      ],
    },
  ];

  for (const p of productsData) {
    const category = categories.find((c) => c.slug === p.categorySlug)!;
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        vendorId: vendor.id,
        categoryId: category.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        basePrice: p.basePrice,
        deposit: p.deposit,
        stock: p.stock,
        status: ProductStatus.ACTIVE,
        images: [
          "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
        ],
      },
    });

    for (const t of p.tenures) {
      await prisma.rentalPlan.upsert({
        where: {
          productId_tenureMonths: {
            productId: product.id,
            tenureMonths: t.tenureMonths,
          },
        },
        update: { price: t.price },
        create: {
          productId: product.id,
          tenureMonths: t.tenureMonths,
          price: t.price,
        },
      });
    }
  }

  console.log("✅ Seed complete");
  console.log({ admin: admin.email, vendor: vendor.email, user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
