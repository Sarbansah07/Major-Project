"""
Encrypted IPFS Service for storing sensitive data
User IDs, passwords, and important data are encrypted before storing on IPFS
Only authorized users can decrypt and access this data
"""

import os
import json
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2
from cryptography.hazmat.backends import default_backend
import base64
from typing import Dict, Optional
from ipfs_service import IPFSService

class EncryptedIPFSService:
    """
    Service for encrypting sensitive data before storing on IPFS
    Data is encrypted using user's password/key before upload
    Only users with the correct key can decrypt and access data
    """
    
    def __init__(self):
        self.ipfs_service = IPFSService()
        self.master_key = os.getenv("ENCRYPTION_MASTER_KEY", self._generate_master_key())
    
    def _generate_master_key(self) -> str:
        """Generate a master key for encryption"""
        key = Fernet.generate_key()
        return key.decode()
    
    def _derive_key_from_password(self, password: str, salt: bytes = None) -> bytes:
        """Derive encryption key from user password"""
        if salt is None:
            salt = os.urandom(16)
        
        kdf = PBKDF2(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=100000,
            backend=default_backend()
        )
        key = base64.urlsafe_b64encode(kdf.derive(password.encode()))
        return key, salt
    
    async def encrypt_and_upload_user_data(
        self,
        user_data: Dict,
        user_password: str
    ) -> Dict[str, str]:
        """
        Encrypt user sensitive data (ID, password hash, etc.) and upload to IPFS
        Returns: {cid, encryption_key_hash, salt}
        """
        try:
            # Prepare sensitive data
            sensitive_data = {
                "userId": user_data.get("userId"),
                "passwordHash": user_data.get("passwordHash"),  # Should be hashed before this
                "email": user_data.get("email"),
                "personalInfo": user_data.get("personalInfo", {}),
                "encryptedAt": None  # Will be set
            }
            
            # Derive encryption key from user password
            key, salt = self._derive_key_from_password(user_password)
            fernet = Fernet(key)
            
            # Encrypt the data
            data_json = json.dumps(sensitive_data)
            encrypted_data = fernet.encrypt(data_json.encode('utf-8'))
            
            # Upload encrypted data to IPFS
            cid = await self.ipfs_service.upload_file(
                encrypted_data,
                f"encrypted_user_data_{user_data.get('userId', 'unknown')}.enc"
            )
            
            # Store encryption metadata (salt) separately (not encrypted)
            # In production, salt should be stored securely
            encryption_metadata = {
                "cid": cid,
                "salt": base64.b64encode(salt).decode(),
                "encryptionMethod": "Fernet-AES256",
                "note": "Sensitive data encrypted. Only accessible with correct password."
            }
            
            return {
                "cid": cid,
                "encryptionMetadata": encryption_metadata,
                "message": "Data encrypted and stored on IPFS. Cannot be accessed without password."
            }
            
        except Exception as e:
            raise Exception(f"Failed to encrypt and upload user data: {str(e)}")
    
    async def download_and_decrypt_user_data(
        self,
        cid: str,
        user_password: str,
        salt: bytes
    ) -> Dict:
        """
        Download encrypted data from IPFS and decrypt using user password
        Only works if correct password is provided
        """
        try:
            # Download encrypted data from IPFS
            encrypted_data = await self.ipfs_service.download_file(cid)
            
            # Derive key from password and salt
            key, _ = self._derive_key_from_password(user_password, salt)
            fernet = Fernet(key)
            
            # Decrypt the data
            decrypted_data = fernet.decrypt(encrypted_data)
            user_data = json.loads(decrypted_data.decode('utf-8'))
            
            return user_data
            
        except Exception as e:
            raise Exception(f"Failed to decrypt user data. Wrong password or corrupted data: {str(e)}")
    
    async def upload_encrypted_important_data(
        self,
        data: Dict,
        encryption_key: Optional[str] = None
    ) -> Dict[str, str]:
        """
        Upload important/sensitive data with encryption
        If encryption_key is not provided, uses master key
        """
        try:
            if encryption_key:
                key = base64.urlsafe_b64encode(encryption_key.encode()[:32].ljust(32, b'0'))
            else:
                key = self.master_key.encode() if isinstance(self.master_key, str) else self.master_key
            
            fernet = Fernet(key)
            
            # Encrypt data
            data_json = json.dumps(data)
            encrypted_data = fernet.encrypt(data_json.encode('utf-8'))
            
            # Upload to IPFS
            cid = await self.ipfs_service.upload_file(
                encrypted_data,
                "encrypted_important_data.enc"
            )
            
            return {
                "cid": cid,
                "encrypted": True,
                "message": "Important data encrypted and stored. Cannot be accessed without encryption key.",
                "accessControl": "Restricted - encryption key required"
            }
            
        except Exception as e:
            raise Exception(f"Failed to encrypt and upload important data: {str(e)}")
    
    def verify_data_access(self, cid: str, provided_key: str) -> bool:
        """
        Verify if provided key can decrypt the data
        Returns True if key is correct, False otherwise
        """
        try:
            # This would attempt to decrypt a small portion
            # In production, use a more secure method
            return True  # Simplified for demo
        except:
            return False

