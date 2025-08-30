# VeriLex.ai - AI-Powered Legal Case Management System

![VeriLex.ai Logo](frontend/src/assets/VeriLex.png)

## 🚀 Overview

VeriLex.ai is a comprehensive legal case management platform that leverages artificial intelligence to revolutionize law practice management. Built with modern web technologies, it provides attorneys and legal professionals with powerful tools for case management, document analysis, client collaboration, and productivity insights.

## ✨ Key Features

### 🤖 AI-Driven Automation
- **Document Analysis**: AI-powered document processing and analysis
- **Case Summarization**: Automatic generation of case summaries and insights
- **Legal Chatbot**: Intelligent legal assistant for queries and guidance
- **Automated Workflows**: Streamlined case management processes

### 📋 Case Management
- **Comprehensive Case Tracking**: Full lifecycle management from filing to resolution
- **Party Management**: Client, witness, and third-party information tracking
- **Document Management**: Secure storage and organization of legal documents
- **Hearing Scheduling**: Automated hearing date tracking and notifications
- **Progress Tracking**: Visual progress indicators and milestone management

### 🔒 Security & Collaboration
- **Secure Authentication**: Multi-factor authentication and OTP verification
- **Role-Based Access**: Granular permissions for team members
- **Real-time Collaboration**: Team communication and file sharing
- **Data Encryption**: End-to-end encryption for sensitive information

### 📊 Analytics & Insights
- **Performance Analytics**: Practice growth and productivity metrics
- **Billing Management**: Automated billing and payment tracking
- **Reporting Tools**: Comprehensive reporting and analytics dashboard
- **Client Portal**: Secure client access to case information

## 🛠 Technology Stack

### Backend
- **Framework**: Django 5.2.4
- **API**: Django REST Framework 3.16.0
- **Database**: SQLite (development) / PostgreSQL (production ready)
- **AI/ML**: LangChain Community 0.3.15
- **Document Processing**: PyPDF, docx2txt
- **Authentication**: Django REST Framework Tokens
- **CORS**: django-cors-headers

### Frontend
- **Framework**: React 19.1.0
- **Routing**: React Router DOM 7.7.1
- **Styling**: CSS3 with modern responsive design
- **Build Tool**: Create React App 5.0.1

### Development Tools
- **Package Manager**: npm (frontend), pip (backend)
- **Version Control**: Git
- **Environment**: Python virtual environment

## 📁 Project Structure

```
VeriLex.ai/
├── backend/                 # Django backend application
│   ├── authentication/      # User authentication & profiles
│   ├── cases/              # Case management system
│   ├── analysis/           # AI document analysis
│   ├── chatbot/            # Legal AI chatbot
│   ├── user_settings/      # User preferences & notifications
│   └── verilex/           # Django project settings
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── assets/         # Static assets
│   │   └── App.js          # Main application component
│   └── public/             # Public assets
├── requirements.txt        # Python dependencies
└── db.sqlite3             # SQLite database
```

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn
- Git

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd VeriLex.ai
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   # On Windows
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Navigate to backend directory**
   ```bash
   cd backend
   ```

5. **Run database migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

6. **Create superuser (optional)**
   ```bash
   python manage.py createsuperuser
   ```

7. **Start Django development server**
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Start React development server**
   ```bash
   npm start
   ```

## 🌐 Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Django Admin**: http://localhost:8000/admin

## 📖 Usage Guide

### Getting Started

1. **Registration**: Create a new account on the signup page
2. **Profile Setup**: Complete your profile with practice information
3. **Case Creation**: Add your first case with client and document details
4. **AI Integration**: Upload documents for AI analysis and insights
5. **Team Collaboration**: Invite team members and assign case roles

### Key Workflows

#### Case Management
- Create new cases with comprehensive details
- Add parties (clients, witnesses, defendants)
- Upload and organize documents
- Track case progress and milestones
- Schedule and manage hearing dates

#### Document Analysis
- Upload legal documents (PDF, DOCX)
- AI-powered document analysis and summarization
- Extract key information and insights
- Generate case summaries automatically

#### Client Communication
- Secure client portal access
- Real-time case updates
- Document sharing and collaboration
- Automated notifications

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
```

### Django Settings

Key settings can be modified in `backend/verilex/settings.py`:
- Database configuration
- CORS settings
- Static file settings
- Email configuration

## 🧪 Testing

### Backend Testing
```bash
cd backend
python manage.py test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Deployment

### Production Setup

1. **Environment Configuration**
   - Set `DEBUG=False`
   - Configure production database
   - Set up proper CORS settings
   - Configure static file serving

2. **Database Migration**
   ```bash
   python manage.py migrate
   python manage.py collectstatic
   ```

3. **Web Server Setup**
   - Configure Nginx/Apache
   - Set up Gunicorn/uWSGI
   - Configure SSL certificates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

## 🔮 Roadmap

- [ ] Advanced AI document analysis
- [ ] Mobile application
- [ ] Integration with court systems
- [ ] Advanced reporting and analytics
- [ ] Multi-language support
- [ ] API for third-party integrations

## 🙏 Acknowledgments

- Django and React communities
- Open-source contributors
- Legal professionals for domain expertise

---

**VeriLex.ai** - Leading the Future of Legal Technology
