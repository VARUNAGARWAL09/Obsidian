<div align="center">

# 🔮 Obsidian
### Confidential Smart Contract Development Platform

*Build, test, and deploy privacy-preserving smart contracts using Fully Homomorphic Encryption*

[![Next.js](https://img.shields.io/badge/Next.js-13.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.2-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.39-green?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Ollama](https://img.shields.io/badge/Ollama-Llama3-purple?style=for-the-badge)](https://ollama.ai/)

[🚀 Live Demo](https://obsidian-fhe.vercel.app) • [📖 Documentation](https://docs.obsidian-fhe.com) • [🐛 Report Bug](https://github.com/yuv1kun/Obsid1an/issues) • [✨ Request Feature](https://github.com/yuv1kun/Obsid1an/issues)

<p align="center">
  <img src="https://via.placeholder.com/800x400?text=Obsidian+FHE+Platform" alt="Obsidian Platform Screenshot" width="80%" />
</p>

</div>

---

## 🌟 Overview

**Obsidian** is a cutting-edge development platform designed for building confidential smart contracts using **Fully Homomorphic Encryption (FHE)**. Powered by Zama's fhEVM, Obsidian enables developers to create privacy-preserving applications where computations can be performed on encrypted data without ever revealing the underlying information.

This platform integrates AI-powered assistance using Llama 3 via Ollama to provide intelligent code analysis, contextual guidance, and learning resources. Whether you're new to FHE development or an experienced cryptography engineer, Obsidian provides tools to streamline your workflow and ensure best practices for privacy-preserving smart contracts.

### 🎯 Why Obsidian?

- **🔐 Privacy-First**: Build smart contracts that preserve user privacy by default
- **⚡ Developer-Friendly**: Intuitive interface with powerful development tools
- **🛡️ Production-Ready**: Enterprise-grade security and monitoring capabilities
- **🌐 fhEVM Compatible**: Seamless integration with Zama's encrypted virtual machine
- **📊 Real-Time Analytics**: Monitor network performance and detect anomalies

---

## 💻 Installation & Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher) or [yarn](https://yarnpkg.com/) (v1.22 or higher)
- [Ollama](https://ollama.ai/) with Llama 3 model installed

### Getting Started

1. **Clone the repository**

```bash
git clone https://github.com/yuv1kun/Obsid1an.git
cd Obsid1an
```

2. **Install dependencies**

```bash
npm install
# or
yarn install
```

3. **Set up environment variables**

```bash
cp .env.local.example .env.local
```

Edit `.env.local` to configure your environment variables, including the Ollama API URL.

4. **Start the CORS proxy server**

```bash
npm run proxy
# or
yarn proxy
```

5. **Start the development server**

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

---

## ✨ Features

### 🧰️ **Smart Contract Development**
- **Advanced Code Editor** with Solidity syntax highlighting and FHE-specific autocomplete
- **Real-time Compilation** with gas estimation and optimization suggestions
- **Integrated Testing** environment for confidential contract interactions
- **Version Control** with automatic saving and contract history

### 🔑 **FHE Key Management**
- **Secure Key Generation** with RSA-2048, RSA-4096, and ECDSA-P256 support
- **Encrypted Storage** with AES-256 encryption and secure key derivation
- **Key Import/Export** functionality with PEM format support
- **Access Control** with role-based permissions and audit trails

### 🧪 **Transaction Sandbox**
- **Interactive Testing** environment for contract functions
- **Encrypted Parameter** handling with automatic encryption/decryption
- **Gas Estimation** and transaction simulation
- **Real-time Results** with detailed execution logs

### 📊 **Data Visualization**
- **Encrypted Data Charts** with privacy-preserving analytics
- **Performance Metrics** for FHE operations and network health
- **Historical Trends** and anomaly detection
- **Custom Dashboards** with real-time updates

### 🌐 **Network Monitoring**
- **Multi-Network Support** (fhEVM Testnet, Devnet, Local)
- **Real-time Metrics** for CPU, memory, latency, and throughput
- **AI-Powered Anomaly Detection** with confidence scoring
- **Alert System** with customizable thresholds

### 🗄️ **Database Integration**
- **Supabase Backend** with real-time synchronization
- **Persistent Storage** for contracts, keys, and transaction history
- **Row-Level Security** with fine-grained access control
- **Automatic Backups** and data recovery

---

## 🤖 AI Integration

Obsidian integrates a powerful AI assistance system using Llama 3 via Ollama. This integration provides:

- **Smart Contract Analysis**: Automated review for security vulnerabilities and FHE best practices
- **Contextual Assistance**: AI chat that adapts to both casual and technical queries
- **Learning Content**: Customized educational resources based on user expertise level
- **Visual Feedback**: Real-time typing indicators for improved user experience

### AI Architecture

The AI system is implemented through the following components:

```
┌─────────────────┐         ┌────────────────┐         ┌───────────────┐
│  AI Assistant   │         │  AI Service    │         │ CORS Proxy    │
│  Component      │ ───────▶│  (TypeScript)  │ ───────▶│ (Node.js)     │
└─────────────────┘         └────────────────┘         └───────┬───────┘
                                                              │
                                                       ┌──────▼──────┐
                                                       │  Ollama API  │
                                                       │  (llama3)   │
                                                       └─────────────┘
```

The system uses a context-aware prompt engineering approach to differentiate between casual conversation and technical FHE questions, ensuring appropriate responses in all scenarios.

---

## 🚀 Technology Stack

<div align="center">

| Frontend | Backend | Database | Blockchain | Styling |
|----------|---------|----------|------------|--------|
| ![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white) | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white) | ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white) | ![Ethereum](https://img.shields.io/badge/fhEVM-627EEA?style=flat&logo=ethereum&logoColor=white) | ![Tailwind](https://img.shields.io/badge/Tailwind-38B2AC?style=flat&logo=tailwind-css&logoColor=white) |
| ![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black) | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white) | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=flat&logo=postgresql&logoColor=white) | ![Solidity](https://img.shields.io/badge/Solidity-363636?style=flat&logo=solidity&logoColor=white) | ![Shadcn/ui](https://img.shields.io/badge/shadcn/ui-000000?style=flat&logo=shadcnui&logoColor=white) |

</div>

### Core Dependencies
- **Frontend**: Next.js 13.5, React 18.2, TypeScript 5.2
- **UI Components**: Shadcn/ui, Radix UI, Lucide React
- **Styling**: Tailwind CSS 3.3, CSS Variables, Animations
- **Database**: Supabase (PostgreSQL), Real-time subscriptions
- **Blockchain**: Ethers.js 6.8, Zama fhEVM Solidity Library
- **Charts**: Recharts 2.12, Custom D3.js visualizations
- **AI**: Ollama API with Llama 3 model for intelligent assistance

---

## 🧪 Recent Improvements

### AI Connectivity
- Added CORS proxy for seamless browser-to-Ollama connectivity
- Implemented proper error handling and health checks for AI service
- Updated model name to match installed Ollama model (llama3:latest)

### User Experience
- Added AI typing/thinking indicator bubble for improved chat experience
- Implemented context-aware chat handling to respond appropriately to casual and technical queries
- Enhanced error messages with detailed information for troubleshooting

### Code Quality
- Added comprehensive debug logging throughout AI service layer
- Created sample environment configuration file for easy setup
- Implemented robust error handling with user-friendly alerts

---

## 🚀 Contributing

Contributions are welcome! Here's how you can contribute:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add some amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

<div align="center">

**Obsidian** — Bringing privacy and intelligence to smart contract development

Made with ❤️ by the Obsidian Team

</div>

---

## 🏁 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Git** - [Download](https://git-scm.com/)
- **Supabase Account** - [Sign up](https://supabase.com/)

### 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/obsidian-fhe.git
   cd obsidian-fhe
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

   > 💡 **Tip**: You can find these values in your Supabase project dashboard under Settings > API

4. **Set up the database**
   
   The project includes pre-built Supabase migrations. Run them in your Supabase SQL editor:
   ```sql
   -- Run the migration files in order:
   -- 1. supabase/migrations/20250617193032_sparkling_plain.sql
   -- 2. supabase/migrations/20250617194044_crystal_bar.sql  
   -- 3. supabase/migrations/20250617200959_jolly_glade.sql
   ```

5. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

### 🎯 Quick Setup with Sample Data

1. **Visit the Admin Panel**
   
   Go to [http://localhost:3000/admin](http://localhost:3000/admin)

2. **Populate the Database**
   
   Click "Populate Database" to add sample contracts, keys, and metrics

3. **Start Developing**
   
   You're now ready to explore all features with pre-loaded data!

---

## 📁 Project Structure

```
obsidian-fhe/
├── 📁 app/                          # Next.js 13 App Router
│   ├── 📁 admin/                    # Admin panel for database management
│   ├── 📄 globals.css               # Global styles and animations
│   ├── 📄 layout.tsx                # Root layout component
│   └── 📄 page.tsx                  # Home page
├── 📁 components/                   # React components
│   ├── 📁 admin/                    # Admin-specific components
│   ├── 📁 dashboard/                # Network dashboard components
│   ├── 📁 editor/                   # Code editor components
│   ├── 📁 hero/                     # Landing page hero components
│   ├── 📁 key-management/           # FHE key management
│   ├── 📁 layout/                   # Layout components
│   ├── 📁 sandbox/                  # Transaction sandbox
│   ├── 📁 ui/                       # Reusable UI components
│   └── 📁 visualizer/               # Data visualization components
├── 📁 lib/                          # Utility libraries
│   ├── 📄 api.ts                    # API client with Supabase integration
│   ├── 📄 supabase.ts               # Supabase configuration
│   └── 📄 utils.ts                  # Helper utilities
├── 📁 scripts/                      # Database and utility scripts
│   └── 📄 populate-database.ts      # Sample data population
├── 📁 supabase/                     # Database migrations
│   └── 📁 migrations/               # SQL migration files
├── 📄 package.json                  # Dependencies and scripts
├── 📄 tailwind.config.ts            # Tailwind CSS configuration
└── 📄 tsconfig.json                 # TypeScript configuration
```

---

## 🎮 Usage Examples

### Creating a Confidential Voting Contract

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract PrivateVoting is EIP712WithModifier {
    using TFHE for euint32;
    
    struct Proposal {
        string description;
        euint32 voteCount;  // Encrypted vote count
        bool isActive;
    }
    
    mapping(uint256 => Proposal) public proposals;
    mapping(address => mapping(uint256 => ebool)) private hasVoted;
    
    function castVote(
        uint256 proposalId,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        // Vote remains encrypted throughout the process
        ebool notVoted = TFHE.not(hasVoted[msg.sender][proposalId]);
        euint32 increment = TFHE.cmux(notVoted, TFHE.asEuint32(1), TFHE.asEuint32(0));
        
        proposals[proposalId].voteCount = TFHE.add(
            proposals[proposalId].voteCount, 
            increment
        );
        
        hasVoted[msg.sender][proposalId] = TFHE.asEbool(true);
    }
}
```

### Generating FHE Keys

```typescript
// Using the Obsidian API
import { api } from '@/lib/api';

const generateKey = async () => {
  const response = await api.generateKey({
    keyName: 'Production Key',
    keyType: 'RSA-4096',
    password: 'secure_password_123'
  });
  
  if (response.success) {
    console.log('Key generated:', response.result.keyName);
  }
};
```

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### 🐛 Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/your-username/obsidian-fhe/issues)
2. Create a new issue with a clear title and description
3. Include steps to reproduce, expected behavior, and screenshots if applicable

### ✨ Suggesting Features

1. Open a new issue with the "enhancement" label
2. Describe the feature and its potential benefits
3. Provide mockups or examples if possible

### 🔧 Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Test thoroughly**
   ```bash
   npm run test
   npm run build
   ```
5. **Commit with conventional commits**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
6. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### 📋 Development Guidelines

- Follow the existing code style and conventions
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all CI checks pass

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 Obsidian FHE Platform

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 🙏 Acknowledgments

- **[Zama](https://zama.ai/)** - For pioneering FHE technology and the fhEVM
- **[Supabase](https://supabase.com/)** - For providing an excellent backend-as-a-service platform
- **[Vercel](https://vercel.com/)** - For seamless deployment and hosting
- **[Shadcn/ui](https://ui.shadcn.com/)** - For beautiful and accessible UI components

---

## 📞 Support & Contact

<div align="center">

**Need help or have questions?**

[![Discord](https://img.shields.io/badge/Discord-7289DA?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/obsidian-fhe)
[![Twitter](https://img.shields.io/badge/Twitter-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](https://twitter.com/obsidian_fhe)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:support@obsidian-fhe.com)

**⭐ Star this repository if you find it helpful!**

</div>

---

<div align="center">

**Built with ❤️ for the future of privacy-preserving computation**

*Obsidian - Where confidentiality meets innovation*

</div>