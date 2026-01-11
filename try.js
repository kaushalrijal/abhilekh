import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function chunkText(
    text
) {

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,      // Maximum size of each chunk
        chunkOverlap: 200,    // Number of characters to overlap between chunks
        separators: ["\\n\\n", "\\n", " ", ""] // Hierarchy of separators
    });

    const output = await splitter.splitText(text);

    console.log(output);
    // Example output might be:
    // [
    //   "Your long text goes here. It has multiple sentences and paragraphs.\\n\\nNew paragraph",
    //   "New paragraph starts here, with more content."
    // ]

}

const data = chunkText(`Prabin Acharya is a 25-year-old fullstack developer based in Nepal with an online presence at prabinacharyal.com.np and email contact at mail@prabinacharyal.com.np. He describes himself as a passionate developer with intermediate knowledge in building responsive and user-friendly applications using modern technologies including React, Node.js, and MongoDB, with additional proficiency in Next.js and a keen interest in AI and Machine Learning. His technical project portfolio includes three significant applications. ANIMEGHAR is a simple anime streaming website built with NextJs, TailwindCSS, and ShadCN that allows users to watch anime online, features a user-friendly interface, provides real-time updates on new anime content, and offers thousands of anime titles in one place. GUFFGAFF is a real-time chat application developed using ReactJs, NodeJs, ExpressJs, MongoDB, Mongoose, Websocket, TailwindCss, and Zustand, which enables seamless user-to-user chatting, incorporates a robust authentication system with custom hooks, provides a responsive UI with user search functionality, and demonstrates expertise in real-time updates through socket.io implementation. RAAG is a sleek music player application created with Typescript, ReactJs, NodeJs, ExpressJs, MongoDB, Mongoose, TailwindCSS, ShadCN, and Zustand, featuring an admin panel for managing songs and albums with user banning capabilities, functionality to play specific albums and manage favorite songs, and an algorithm for song recommendations based on previous listening history, while also demonstrating advanced MongoDB operations and state management skills. His technical skills span multiple programming languages including JavaScript, TypeScript, Python, C, and C++, with expertise in technologies such as React.js, Next.js, Node.js, Express.js, Tanstack Query, TailwindCSS, Shadcn, and Socket.io. He is proficient with libraries including Zustand, bcrypt.js, and JWT for authentication, tools like GitHub, Postman, and VS Code, databases and ORMs including MongoDB, Mongoose, Prisma, Neon, and Supabase, and design tools Figma and Photoshop. His certifications include winner certifications from DELTA 5.0 Grand Hackathon for Software Hackathon and Robotics Club ERC for Technomorph Hardware Hackathon, Best Social Impact Project Certification from ACES Techfest 7.0 Hackathon, a Microdegree in AI Certification from FuseMachines, Responsive Web Design Certification from freecodecamp.org, and JavaScript Essentials Certification from the Association of Computer Engineering Students (ACES). His educational background includes attendance at Janata Secondary School from 2019 to 2023 where he completed grades 8 through 12 with a 3.81 GPA in grade 12 (SLC), completion of a Microdegree in Artificial Intelligence at FuseMachines from April 2025 to December 2025, and current enrollment at IOE Eastern Regional Campus starting in 2024 pursuing a Bachelor in Computer Engineering (BE).`);
// console.log(data);