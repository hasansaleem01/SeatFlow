import prisma from "../src/config/database.js";

const genres = [
    { name: "Action", slug: "action" },
    { name: "Adventure", slug: "adventure" },
    { name: "Animation", slug: "animation" },
    { name: "Comedy", slug: "comedy" },
    { name: "Crime", slug: "crime" },
    { name: "Documentary", slug: "documentary" },
    { name: "Drama", slug: "drama" },
    { name: "Fantasy", slug: "fantasy" },
    { name: "Horror", slug: "horror" },
    { name: "Mystery", slug: "mystery" },
    { name: "Romance", slug: "romance" },
    { name: "Science Fiction", slug: "science-fiction" },
    { name: "Thriller", slug: "thriller" },
];

const languages = [
    { name: "Hindi", code: "hi" },
    { name: "English", code: "en" },
    { name: "Tamil", code: "ta" },
    { name: "Telugu", code: "te" },
    { name: "Malayalam", code: "ml" },
    { name: "Kannada", code: "kn" },
    { name: "Bengali", code: "bn" },
    { name: "Marathi", code: "mr" },
    { name: "Punjabi", code: "pa" },
    { name: "Gujarati", code: "gu" },
];

const main = async () => {
    console.log("Starting database seeding...");

    await prisma.$transaction(async (tx) => {

        for (const genre of genres) {
            await tx.genre.upsert({
                where: {
                    slug: genre.slug,
                },

                update: {
                    name: genre.name,
                },

                create: genre,
            });
        }

        for (const language of languages) {
            await tx.language.upsert({
                where: {
                    code: language.code,
                },

                update: {
                    name: language.name,
                },

                create: language,
            });
        }
    });

    console.log(`${genres.length} genres seeded successfully`);

    console.log(
        `${languages.length} languages seeded successfully`
    );

    console.log("Database seeding completed successfully");
};

main()
    .catch((error) => {
        console.error("Database seeding failed:", error);

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });