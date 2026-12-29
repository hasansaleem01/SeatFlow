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

       for (const city of cities) {
    await tx.city.upsert({
        where: {
            slug: city.slug,
        },

        update: {
            name: city.name,
            state: city.state,
        },

        create: city,
    });
}
    });

    console.log(`${genres.length} genres seeded successfully`);

    console.log(
        `${languages.length} languages seeded successfully`
    );
console.log(
    `${cities.length} cities seeded successfully`);
    console.log("Database seeding completed successfully");

    

};

const cities = [
    {
        name: "Prayagraj",
        state: "Uttar Pradesh",
        slug: "prayagraj",
    },
    {
        name: "Lucknow",
        state: "Uttar Pradesh",
        slug: "lucknow",
    },
    {
        name: "Varanasi",
        state: "Uttar Pradesh",
        slug: "varanasi",
    },
    {
        name: "Kanpur",
        state: "Uttar Pradesh",
        slug: "kanpur",
    },
    {
        name: "Noida",
        state: "Uttar Pradesh",
        slug: "noida",
    },
    {
        name: "Delhi",
        state: "Delhi",
        slug: "delhi",
    },
    {
        name: "Mumbai",
        state: "Maharashtra",
        slug: "mumbai",
    },
    {
        name: "Pune",
        state: "Maharashtra",
        slug: "pune",
    },
    {
        name: "Bengaluru",
        state: "Karnataka",
        slug: "bengaluru",
    },
    {
        name: "Hyderabad",
        state: "Telangana",
        slug: "hyderabad",
    },
    {
        name: "Chennai",
        state: "Tamil Nadu",
        slug: "chennai",
    },
    {
        name: "Kolkata",
        state: "West Bengal",
        slug: "kolkata",
    },
    {
        name: "Jaipur",
        state: "Rajasthan",
        slug: "jaipur",
    },
    {
        name: "Ahmedabad",
        state: "Gujarat",
        slug: "ahmedabad",
    },
    {
        name: "Patna",
        state: "Bihar",
        slug: "patna",
    },
    {
        name: "Bhopal",
        state: "Madhya Pradesh",
        slug: "bhopal",
    },
    {
        name: "Indore",
        state: "Madhya Pradesh",
        slug: "indore",
    },
    {
        name: "Gurugram",
        state: "Haryana",
        slug: "gurugram",
    },
    {
        name: "Chandigarh",
        state: "Chandigarh",
        slug: "chandigarh",
    },
    {
        name: "Kochi",
        state: "Kerala",
        slug: "kochi",
    },
];

main()
    .catch((error) => {
        console.error("Database seeding failed:", error);

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });