import prisma from "../src/config/database.js";

const titles = [
    "Beyond the Horizon",
    "The Last Kingdom",
    "Silent Streets",
    "Midnight Expressway",
    "The Forgotten City",
    "Project Infinity",
    "Broken Dreams",
    "The Final Mission",
    "Lost in Time",
    "Shadows of Tomorrow",
];

const certifications = [
    "U",
    "UA",
    "A",
];

const main = async () => {
    console.log("Starting movie seeding...");

    const [genres, languages] = await Promise.all([
        prisma.genre.findMany({
            orderBy: {
                slug: "asc",
            },
        }),

        prisma.language.findMany({
            orderBy: {
                code: "asc",
            },
        }),
    ]);

    if (genres.length < 2 || languages.length < 2) {
        throw new Error(
            "Please seed genres and languages first"
        );
    }

    await prisma.$transaction(async (tx) => {
        for (let i = 0; i < 50; i++) {
            const movieId =
                `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;

            const title =
                `${titles[i % titles.length]} ${i + 1}`;

            const selectedGenres = [
                genres[i % genres.length],
                genres[(i + 1) % genres.length],
            ];

            const selectedLanguages = [
                languages[i % languages.length],
                languages[(i + 3) % languages.length],
            ];

            const releaseDate = new Date(
                Date.UTC(
                    2010 + (i % 16),
                    i % 12,
                    (i % 28) + 1
                )
            );

            await tx.movie.upsert({
                where: {
                    id: movieId,
                },

                update: {},

                create: {
                    id: movieId,

                    title,

                    description:
                        `A fictional movie called ${title} created for development and testing.`,

                    durationMinutes: 90 + (i % 100),

                    releaseDate,

                    certification:
                        certifications[
                            i % certifications.length
                        ],

                    genres: {
                        create: selectedGenres.map(
                            (genre) => ({
                                genre: {
                                    connect: {
                                        id: genre.id,
                                    },
                                },
                            })
                        ),
                    },

                    languages: {
                        create: selectedLanguages.map(
                            (language) => ({
                                language: {
                                    connect: {
                                        id: language.id,
                                    },
                                },
                            })
                        ),
                    },
                },
            });
        }
    }, {
        timeout: 30000,
    });

    console.log("Movie seeding completed successfully");
};

main()
    .catch((error) => {
        console.error("Movie seeding failed:", error);

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });