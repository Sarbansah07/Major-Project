import os
import requests
from typing import Optional
import json
from dotenv import load_dotenv

load_dotenv()

class IPFSService:
    """
    IPFS service using Pinata or Web3.Storage
    """
    
    def __init__(self):
        self.pinata_api_key = os.getenv("PINATA_API_KEY", "")
        self.pinata_secret_key = os.getenv("PINATA_SECRET_KEY", "")
        self.web3_storage_token = os.getenv("WEB3_STORAGE_TOKEN", "")
        self.use_pinata = bool(self.pinata_api_key and self.pinata_secret_key)
        self.use_web3_storage = bool(self.web3_storage_token)
        
        # Fallback: use local IPFS node or public gateway
        self.ipfs_gateway = os.getenv("IPFS_GATEWAY", "https://ipfs.io/ipfs/")
    
    async def upload_file(self, file_content: bytes, filename: str) -> str:
        """
        Upload file to IPFS and return CID
        """
        if self.use_pinata:
            return await self._upload_to_pinata(file_content, filename)
        elif self.use_web3_storage:
            return await self._upload_to_web3_storage(file_content, filename)
        else:
            # Fallback: simulate IPFS upload (return mock CID)
            # In production, you would use a local IPFS node
            return self._generate_mock_cid(file_content)
    
    async def _upload_to_pinata(self, file_content: bytes, filename: str) -> str:
        """
        Upload to Pinata IPFS service
        """
        try:
            url = "https://api.pinata.cloud/pinning/pinFileToIPFS"
            
            files = {
                'file': (filename, file_content)
            }
            
            headers = {
                'pinata_api_key': self.pinata_api_key,
                'pinata_secret_api_key': self.pinata_secret_key
            }
            
            response = requests.post(url, files=files, headers=headers, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            return data['IpfsHash']
        except Exception as e:
            print(f"Pinata upload failed: {e}")
            # Fallback to mock CID
            return self._generate_mock_cid(file_content)
    
    async def _upload_to_web3_storage(self, file_content: bytes, filename: str) -> str:
        """
        Upload to Web3.Storage IPFS service
        """
        try:
            url = "https://api.web3.storage/upload"
            
            headers = {
                'Authorization': f'Bearer {self.web3_storage_token}',
                'Content-Type': 'application/octet-stream'
            }
            
            response = requests.post(url, data=file_content, headers=headers, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            return data['cid']
        except Exception as e:
            print(f"Web3.Storage upload failed: {e}")
            # Fallback to mock CID
            return self._generate_mock_cid(file_content)
    
    def _generate_mock_cid(self, file_content: bytes) -> str:
        """
        Generate a mock CID for demo purposes
        In production, use actual IPFS node
        """
        import hashlib
        hash_obj = hashlib.sha256(file_content)
        hash_hex = hash_obj.hexdigest()
        # Format as IPFS CID (simplified)
        return f"Qm{hash_hex[:44]}"
    
    async def download_file(self, cid: str) -> bytes:
        """
        Download file from IPFS using CID
        """
        try:
            # Try Pinata gateway first
            if self.use_pinata:
                url = f"https://gateway.pinata.cloud/ipfs/{cid}"
            else:
                url = f"{self.ipfs_gateway}{cid}"
            
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            return response.content
        except Exception as e:
            print(f"IPFS download failed: {e}")
            # For demo, return empty bytes
            # In production, implement proper error handling
            raise Exception(f"Failed to download from IPFS: {str(e)}")

