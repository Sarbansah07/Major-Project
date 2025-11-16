"""
User service for handling user registration and authentication
Sensitive data (user ID, password) stored encrypted on IPFS
"""

import hashlib
import secrets
import base64
from typing import Dict, Optional
from encrypted_ipfs_service import EncryptedIPFSService

class UserService:
    """
    Service for user management
    Handles user registration, authentication
    Stores sensitive data encrypted on IPFS
    """
    
    def __init__(self):
        self.encrypted_ipfs = EncryptedIPFSService()
        self.users_db = {}  # In production, use proper database
    
    def hash_password(self, password: str) -> str:
        """Hash password using SHA256 (in production, use bcrypt/argon2)"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    async def register_user(
        self,
        user_id: str,
        password: str,
        email: str,
        personal_info: Optional[Dict] = None
    ) -> Dict:
        """
        Register a new user
        Stores sensitive data encrypted on IPFS
        Returns encrypted data CID
        """
        try:
            # Check if user already exists
            if user_id in self.users_db:
                raise Exception("User already exists")
            
            # Hash password
            password_hash = self.hash_password(password)
            
            # Prepare user data
            user_data = {
                "userId": user_id,
                "passwordHash": password_hash,
                "email": email,
                "personalInfo": personal_info or {}
            }
            
            # Encrypt and upload to IPFS
            encrypted_result = await self.encrypted_ipfs.encrypt_and_upload_user_data(
                user_data,
                password
            )
            
            # Store user record (without sensitive data)
            user_record = {
                "userId": user_id,
                "encryptedDataCID": encrypted_result["cid"],
                "encryptionMetadata": encrypted_result["encryptionMetadata"],
                "registeredAt": None,  # Would add timestamp
                "publicAddress": None  # Would be Ethereum address
            }
            
            self.users_db[user_id] = user_record
            
            return {
                "success": True,
                "userId": user_id,
                "encryptedDataCID": encrypted_result["cid"],
                "message": "User registered. Sensitive data encrypted and stored on IPFS.",
                "accessNote": "Data cannot be accessed without password. Only user can decrypt."
            }
            
        except Exception as e:
            raise Exception(f"User registration failed: {str(e)}")
    
    async def authenticate_user(self, user_id: str, password: str) -> Dict:
        """
        Authenticate user
        Downloads and decrypts user data from IPFS to verify credentials
        """
        try:
            if user_id not in self.users_db:
                return {"authenticated": False, "error": "User not found"}
            
            user_record = self.users_db[user_id]
            cid = user_record["encryptedDataCID"]
            salt = base64.b64decode(user_record["encryptionMetadata"]["salt"])
            
            # Attempt to decrypt user data
            try:
                user_data = await self.encrypted_ipfs.download_and_decrypt_user_data(
                    cid,
                    password,
                    salt
                )
                
                # Verify password hash
                password_hash = self.hash_password(password)
                if user_data["passwordHash"] == password_hash:
                    return {
                        "authenticated": True,
                        "userId": user_id,
                        "message": "Authentication successful"
                    }
                else:
                    return {"authenticated": False, "error": "Invalid password"}
                    
            except Exception as e:
                return {"authenticated": False, "error": "Decryption failed - wrong password"}
                
        except Exception as e:
            return {"authenticated": False, "error": str(e)}
    
    def get_user_public_info(self, user_id: str) -> Optional[Dict]:
        """Get public user information (no sensitive data)"""
        if user_id not in self.users_db:
            return None
        
        user_record = self.users_db[user_id]
        return {
            "userId": user_record["userId"],
            "encryptedDataCID": user_record["encryptedDataCID"],
            "registeredAt": user_record.get("registeredAt"),
            "note": "Sensitive data encrypted on IPFS. Cannot be accessed without password."
        }

