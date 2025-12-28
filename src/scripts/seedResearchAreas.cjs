// scripts/seedResearchAreas.cjs
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');
require('dotenv').config({ path: '../../.env' }); // Adjust path as needed

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID,
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL
};

console.log('Firebase Config:', firebaseConfig);
console.log('Seeding research_areas collection...');
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample research areas data
const researchAreas = [
  {
    title: 'Explainable AI (XAI)',
    description: 'Developing transparent and interpretable AI systems that provide insights into their decision-making processes for clinical applications.',
    icon: 'brain',
    projects: ['ALL Diagnosis Project', 'Medical XAI Framework', 'Clinical Decision Support'],
    status: 'active'
  },
  {
    title: 'eXplainable Deep Learning',
    description: 'Creating methods to interpret and explain complex deep learning models for various medical and financial applications.',
    icon: 'network',
    projects: ['Deep Learning Interpretability', 'Model Visualization Tools'],
    status: 'active'
  },
  {
    title: 'Evaluation Metrics for XAI',
    description: 'Designing quantitative and qualitative metrics to assess the effectiveness and trustworthiness of XAI methods.',
    icon: 'chart-line',
    projects: ['XAI Benchmarking Framework', 'Trust Metrics Development'],
    status: 'active'
  },
  {
    title: 'Multimodal AI Systems',
    description: 'Integrating multiple AI models and leveraging knowledge graphs for enhanced reasoning and explainability in complex systems.',
    icon: 'cpu',
    projects: ['Cross-Modal Learning', 'Knowledge Graph Integration'],
    status: 'active'
  },
  {
    title: 'Medical Imaging with AI',
    description: 'Applying AI and XAI techniques to medical imaging for improved cancer detection, diagnosis and treatment planning.',
    icon: 'heart',
    projects: ['Cancer Detection AI', 'Medical Image Analysis', 'Radiology AI'],
    status: 'active'
  },
  {
    title: 'Trustworthy AI',
    description: 'Developing ethical, reliable, and human-centered AI systems that are safe for real-world clinical applications.',
    icon: 'shield',
    projects: ['AI Ethics Framework', 'Bias Detection Tools', 'Safety Protocols'],
    status: 'active'
  },
  {
    title: 'AI for Financial Markets',
    description: 'Applying XAI techniques to stock market prediction and financial risk assessment.',
    icon: 'chart-line',
    projects: ['Stock Market Prediction', 'Risk Assessment Models'],
    status: 'active'
  },
  {
    title: 'Natural Language Processing',
    description: 'Developing interpretable NLP models for medical text analysis and report generation.',
    icon: 'book-open',
    projects: ['Medical Text Analysis', 'Clinical Report Generation'],
    status: 'planned'
  }
];

async function seedResearchAreas() {
  try {
    const researchCollection = collection(db, 'research_areas');
    let successCount = 0;
    let errorCount = 0;

    console.log(`📚 Adding ${researchAreas.length} research areas to Firebase...\n`);
    
    for (let i = 0; i < researchAreas.length; i++) {
      const area = researchAreas[i];
      try {
        const researchData = {
          ...area,
          createdAt: serverTimestamp(),
          createdBy: 'seed-script',
          updatedAt: serverTimestamp(),
          updatedBy: 'seed-script'
        };

        await addDoc(researchCollection, researchData);
        successCount++;
        console.log(`✅ Added: ${area.title}`);
        
        // Small delay to avoid rate limiting
        if (i < researchAreas.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
      } catch (error) {
        errorCount++;
        console.error(`❌ Error adding research area ${i + 1}:`, error.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   Total research areas: ${researchAreas.length}`);
    console.log(`   Successfully added: ${successCount}`);
    console.log(`   Failed: ${errorCount}`);
    
    if (successCount > 0) {
      console.log('\n✅ Research areas collection seeded successfully!');
      console.log('   You can now use the ResearchManager component');
    } else {
      console.log('\n❌ No research areas were added. Please check your Firebase configuration.');
    }
    
  } catch (error) {
    console.error('❌ Setup error:', error.message);
  } finally {
    process.exit(0);
  }
}

seedResearchAreas();