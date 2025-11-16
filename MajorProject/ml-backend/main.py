from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
from dotenv import load_dotenv
import requests
import json
from typing import Optional
from pydantic import BaseModel

from ml_model import DamageAnalyzer
from ipfs_service import IPFSService
from user_service import UserService

load_dotenv()

app = FastAPI(title="Vehicle Insurance ML Backend")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
damage_analyzer = DamageAnalyzer()
ipfs_service = IPFSService()
user_service = UserService()

# Request models
class MLRequest(BaseModel):
    ipfs_cid: str

class EvaluateClaimRequest(BaseModel):
    claim_id: int
    policy_id: int
    severity: int
    ipfs_evidence_cid: str
    ml_report_cid: str

class FabricVerifyRequest(BaseModel):
    claimId: int
    severity: int

class UserRegistrationRequest(BaseModel):
    userId: str
    password: str
    email: str
    personalInfo: Optional[dict] = None

class UserAuthRequest(BaseModel):
    userId: str
    password: str

@app.get("/")
async def root():
    return {"message": "Vehicle Insurance ML Backend API", "status": "running"}

@app.post("/upload-ipfs")
async def upload_to_ipfs(file: UploadFile = File(...)):
    """
    Upload a file to IPFS and return the CID
    """
    try:
        # Read file content
        contents = await file.read()
        
        # Upload to IPFS
        cid = await ipfs_service.upload_file(contents, file.filename)
        
        return {
            "success": True,
            "cid": cid,
            "filename": file.filename
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"IPFS upload failed: {str(e)}")

@app.post("/run-ml")
async def run_ml_analysis(request: MLRequest):
    """
    Download image from IPFS, run ML analysis, upload ML report to IPFS
    """
    try:
        # Download image from IPFS
        image_data = await ipfs_service.download_file(request.ipfs_cid)
        
        # Run ML analysis
        ml_result = damage_analyzer.analyze_damage(image_data)
        
        # Upload ML report to IPFS
        ml_report_json = json.dumps(ml_result)
        ml_report_cid = await ipfs_service.upload_file(
            ml_report_json.encode('utf-8'),
            'ml-report.json'
        )
        
        return {
            "success": True,
            "severity": ml_result["severity"],
            "damage_parts": ml_result["damage_parts"],
            "confidence": ml_result["confidence"],
            "ml_report_cid": ml_report_cid,
            "full_report": ml_result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"ML analysis failed: {str(e)}")

@app.post("/evaluate-claim")
async def evaluate_claim(request: EvaluateClaimRequest):
    """
    Evaluate a claim by calling Fabric verification and updating contract
    """
    try:
        # Call Fabric verification
        fabric_url = os.getenv("FABRIC_API_URL", "http://localhost:3001")
        fabric_response = requests.post(
            f"{fabric_url}/fabric/verify",
            json={
                "claimId": request.claim_id,
                "severity": request.severity
            },
            timeout=10
        )
        
        fabric_data = fabric_response.json() if fabric_response.status_code == 200 else {"verified": False}
        
        # In a real implementation, you would call the smart contract here
        # For now, we return the evaluation result
        return {
            "success": True,
            "claim_id": request.claim_id,
            "severity": request.severity,
            "fabric_verified": fabric_data.get("verified", False),
            "auto_approve": request.severity >= 60,
            "evaluation": "APPROVED" if (request.severity >= 60 or fabric_data.get("verified", False)) else "PENDING"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Claim evaluation failed: {str(e)}")

@app.post("/fabric-verify")
async def fabric_verify(request: FabricVerifyRequest):
    """
    Proxy endpoint to Fabric verification service
    """
    try:
        fabric_url = os.getenv("FABRIC_API_URL", "http://localhost:3001")
        response = requests.post(
            f"{fabric_url}/fabric/verify",
            json={
                "claimId": request.claimId,
                "severity": request.severity
            },
            timeout=10
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            return {"verified": False, "error": "Fabric service unavailable"}
    except Exception as e:
        return {"verified": False, "error": str(e)}

@app.post("/user/register")
async def register_user(request: UserRegistrationRequest):
    """
    Register a new user
    Sensitive data (user ID, password) encrypted and stored on IPFS
    """
    try:
        result = await user_service.register_user(
            request.userId,
            request.password,
            request.email,
            request.personalInfo
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/user/authenticate")
async def authenticate_user(request: UserAuthRequest):
    """
    Authenticate user
    Downloads encrypted data from IPFS and verifies password
    """
    try:
        result = await user_service.authenticate_user(request.userId, request.password)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/user/{userId}")
async def get_user_info(userId: str):
    """
    Get public user information
    Sensitive data is encrypted on IPFS and not accessible
    """
    try:
        user_info = user_service.get_user_public_info(userId)
        if not user_info:
            raise HTTPException(status_code=404, detail="User not found")
        return user_info
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "healthy", "ml_model_loaded": damage_analyzer.model is not None}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

