from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
import os
import logging
from dotenv import load_dotenv
from langchain_community.llms import Ollama

load_dotenv()
logger = logging.getLogger(__name__)

class IndianLegalChatView(APIView):
    permission_classes = [IsAuthenticated]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.conversations = {}

    def get(self, request):
        try:
            # Test Ollama connection with your custom model
            llm = Ollama(
                model="verilex.ai",
                base_url="http://localhost:11434",  # Default Ollama URL
                temperature=0.1
            )
            
            test_response = llm.invoke("Hello!")
            return Response({
                'status': 'success',
                'model_name': 'verilex.ai',
                'test_response': str(test_response),
                'ollama_status': 'Connected successfully'
            })
        except Exception as e:
            return Response({
                'status': 'error',
                'message': f'Ollama connection failed: {str(e)}',
                'model_name': 'verilex.ai'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request):
        question = request.data.get("question", "").strip()
        if not question:
            return Response({"error": "Question is required"}, status=status.HTTP_400_BAD_REQUEST)

        user_id = request.user.id
        if user_id not in self.conversations:
            self.conversations[user_id] = []

        try:
            # Build context from previous conversation
            context = ""
            if self.conversations[user_id]:
                context = "Previous conversation:\n"
                for q, a in self.conversations[user_id][-3:]:
                    context += f"Q: {q}\nA: {a}\n\n"

            # Use Ollama with your custom verilex.ai model
            llm = Ollama(
                model="verilex.ai",
                base_url="http://localhost:11434",  # Default Ollama URL
                temperature=0.3
            )

            # Simple prompt with just the question and context
            prompt = f"{context}Question: {question}"

            logger.info(f"Generating response for: {question[:100]}...")
            response = llm.invoke(prompt)
            
            # Extract the answer from Ollama response
            answer = str(response).strip()

            if not answer or len(answer.strip()) < 20:
                answer = (
                    "I can only answer general legal questions about Indian law. "
                    "For legal advice, please consult a licensed advocate."
                )

            self.conversations[user_id].append((question, answer))
            if len(self.conversations[user_id]) > 10:
                self.conversations[user_id] = self.conversations[user_id][-10:]

            return Response({
                "answer": answer.strip(),
                "disclaimer": "This is general information about Indian law and not legal advice.",
                "model_used": "verilex.ai (Ollama)"
            })

        except Exception as e:
            logger.error(f"Error generating response: {str(e)}")
            return Response({
                "answer": "I can only answer general legal questions about Indian law. For legal advice, please consult a licensed advocate.",
                "disclaimer": "This is general information about Indian law and not legal advice.",
                "error": f"Ollama error: {str(e)}"
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
