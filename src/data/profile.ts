import type { Profile } from './types'

export const profile: Profile = {
  name: 'Nadir Askarov',
  role: 'AI Engineer & AI Automation',
  tagline: 'LLM apps · AI agents · speech AI · automation',
  location: 'Baku, Azerbaijan',
  about: [
    "I'm an AI Engineer specializing in LLM applications, autonomous agents and workflow automation.",
    'I build production RAG systems, fine-tune speech models (Whisper, Azerbaijani ASR and TTS) and deploy containerized AI services on AWS.',
    'Day to day I work in Python with LangChain, LangGraph, FastAPI, PyTorch, n8n and Docker.',
    "I'm completing my Computer Science degree at UFAZ in Baku and recently finished an AI Engineer internship at Limaze.",
  ],
  skills: [
    { label: 'Languages & Tools', items: ['Python', 'SQL', 'Next.js', 'JavaScript', 'Git', 'Linux'] },
    {
      label: 'AI & ML',
      items: [
        'AI Agents',
        'LangChain',
        'LangGraph',
        'MCP',
        'RAG',
        'Prompt Engineering',
        'Fine-Tuning',
        'PyTorch',
        'Hugging Face',
      ],
    },
    { label: 'Vector & Data Stores', items: ['Pinecone', 'FAISS', 'Chroma', 'PostgreSQL', 'Redis'] },
    {
      label: 'Workflow Automation',
      items: ['n8n', 'Zapier', 'Business Process Automation', 'API Integrations'],
    },
    { label: 'Backend', items: ['FastAPI', 'Flask', 'REST APIs'] },
    {
      label: 'DevOps & MLOps',
      items: ['Docker', 'GitHub Actions', 'CI/CD', 'AWS', 'Google Cloud Platform', 'Model Deployment'],
    },
  ],
  languages: [
    'Azerbaijani: native',
    'English: professional working proficiency',
    'Russian: professional working proficiency',
  ],
  email: 'nadirr2609@gmail.com',
  links: {
    linkedin: 'https://linkedin.com/in/nadiraskarov',
    github: 'https://github.com/nadir2609',
    cv: '/nadir_askarov_cv.pdf',
  },
  // Set to '/photo.jpg' once Nadir adds public/photo.jpg; null shows the "NA" monogram.
  photoSrc: null,
}
