# 🚀 MaxxiLearn

MaxxiLearn is an intelligent, AI-powered learning companion designed to transform the way students understand and practice concepts. It provides personalized explanations, interactive doubt solving, and dynamic quiz generation—making learning smarter and more effective.

---

## 🧠 Overview

MaxxiLearn is a next-generation learning platform that helps students learn complex topics in a simple and interactive way. Instead of passive learning, users can actively engage with AI to ask questions, understand concepts, and test their knowledge.

---

## ✨ Features

* 💬 **AI-Powered Doubt Solving**

  * Ask questions and get clear, structured answers
  * Supports follow-up questions for better understanding

* 🧠 **Simplified Explanations**

  * Converts complex topics into easy-to-understand language
  * Provides examples for better clarity

* 📝 **AI Quiz Generator**

  * Generates practice questions based on topics
  * Supports MCQs and short-answer questions

* 📊 **Interactive Learning**

  * Engage with content instead of passive reading
  * Improve understanding through active participation

---

## 🎯 Objective

The goal of MaxxiLearn is to:

* Make learning **simple and accessible**
* Provide **personalized learning support**
* Encourage **active learning**
* Enhance understanding using AI

---

## 🛠️ Tech Stack

### Frontend

* Next.js (App Router)
* React
* Tailwind CSS

### Backend

* Next.js API Routes

### Database

* MongoDB (optional for user data & progress tracking)

### AI Integration

* Groq API (Fast AI Inference)

---

## 📁 Project Structure

```
MaxxiLearn/
│
├── app/
│   ├── page.jsx
│   ├── dashboard/page.jsx
│   ├── api/
│   │   ├── chat/route.js
│   │   ├── explain/route.js
│   │   └── quiz/route.js
│
├── components/
│   ├── ChatBox.jsx
│   ├── QuizCard.jsx
│   ├── Navbar.jsx
│
├── lib/
│   ├── groq.ts
│   ├── auth.ts
│   └── mongodb.ts
│
├── models/
│   └── User.js
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/mukesh-2096/maxxilearn.git
cd maxxilearn
```

---

### 2️⃣ Install dependencies

```bash
npm install
```

---

### 3️⃣ Setup environment variables

Create a `.env.local` file in the root:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=mixtral-8x7b-32768
MONGODB_URI=your_mongodb_uri_here
```

---

### 4️⃣ Run the development server

```bash
npm run dev
```

---

### 5️⃣ Open in browser

```
http://localhost:3000
```

---

## 🤖 AI Integration (Groq)

MaxxiLearn uses Groq API to power:

* Real-time doubt solving chatbot
* Simplified explanations for complex topics
* Dynamic quiz generation

---

## 📌 Example Use Cases

* Ask: *“Explain recursion in simple terms”*
* Get beginner-friendly explanations
* Generate quizzes on topics like:

  * JavaScript
  * Data Structures
  * React

---

## 🚀 Future Enhancements

* 📊 User progress tracking dashboard
* 🔐 Authentication system
* 🎙️ Voice-based input
* 📚 Personalized learning paths
* 🌐 Multi-language support

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 💡 Inspiration

MaxxiLearn is built with the vision of making education more accessible, interactive, and intelligent using modern AI technologies.

---

## 🧾 Short Description

**MaxxiLearn is an AI-powered learning companion that helps students understand concepts, solve doubts, and practice with dynamically generated quizzes.**

---

## 👨‍💻 Author

**Vds Mukesh**

---

⭐ If you like this project, give it a star on GitHub!
