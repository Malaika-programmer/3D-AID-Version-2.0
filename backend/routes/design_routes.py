from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel, Field
from typing import Dict, List, Optional
from datetime import datetime, timezone
import uuid
import logging
from motor.motor_asyncio import AsyncIOMotorDatabase

from models.layout_generator import layout_generator

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/design", tags=["design"])

# Database will be set by main app
db: Optional[AsyncIOMotorDatabase] = None

def set_database(database: AsyncIOMotorDatabase):
    global db
    db = database

class RoomSpecification(BaseModel):
    bedroom: int = Field(default=0, ge=0, description="Number of bedrooms")
    kitchen: int = Field(default=0, ge=0, description="Number of kitchens")
    bathroom: int = Field(default=0, ge=0, description="Number of bathrooms")
    living_room: int = Field(default=0, ge=0, description="Number of living rooms")
    dining_room: int = Field(default=0, ge=0, description="Number of dining rooms")
    garage: int = Field(default=0, ge=0, description="Number of garages")

class DesignRequest(BaseModel):
    land_size: float = Field(..., gt=0, description="Land size in marlas")
    floors: int = Field(..., ge=1, le=10, description="Number of floors")
    rooms: RoomSpecification
    client_name: Optional[str] = None

class DesignResponse(BaseModel):
    design_id: str
    layout: Dict
    created_at: str
    client_name: Optional[str] = None

@router.post("/generate_layout", response_model=DesignResponse)
async def generate_layout(request: DesignRequest):
    """
    Generate AI-powered building layout based on specifications
    """
    try:
        logger.info(f"Generating layout: land_size={request.land_size}, floors={request.floors}")
        
        # Convert rooms to dictionary
        rooms_dict = request.rooms.model_dump()
        
        # Generate layout using AI model
        layout = layout_generator.generate_layout(
            land_size=request.land_size,
            floors=request.floors,
            rooms=rooms_dict
        )
        
        # Create design record
        design_id = str(uuid.uuid4())
        design_doc = {
            'design_id': design_id,
            'land_size': request.land_size,
            'floors': request.floors,
            'rooms': rooms_dict,
            'layout': layout,
            'client_name': request.client_name,
            'created_at': datetime.now(timezone.utc).isoformat(),
            'updated_at': datetime.now(timezone.utc).isoformat()
        }
        
        # Save to database
        await db.designs.insert_one(design_doc)
        
        logger.info(f"Layout generated successfully: design_id={design_id}")
        
        return DesignResponse(
            design_id=design_id,
            layout=layout,
            created_at=design_doc['created_at'],
            client_name=request.client_name
        )
        
    except Exception as e:
        logger.error(f"Error generating layout: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate layout: {str(e)}")

@router.get("/designs/{design_id}", response_model=DesignResponse)
async def get_design(design_id: str):
    """
    Retrieve a saved design by ID
    """
    try:
        design = await db.designs.find_one({'design_id': design_id}, {'_id': 0})
        
        if not design:
            raise HTTPException(status_code=404, detail="Design not found")
        
        return DesignResponse(
            design_id=design['design_id'],
            layout=design['layout'],
            created_at=design['created_at'],
            client_name=design.get('client_name')
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving design: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve design")

@router.get("/designs", response_model=List[Dict])
async def list_designs(limit: int = 50):
    """
    List all saved designs
    """
    try:
        designs = await db.designs.find(
            {},
            {'_id': 0, 'design_id': 1, 'land_size': 1, 'floors': 1, 'client_name': 1, 'created_at': 1}
        ).sort('created_at', -1).limit(limit).to_list(limit)
        
        return designs
        
    except Exception as e:
        logger.error(f"Error listing designs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to list designs")

class UpdateDesignRequest(BaseModel):
    layout: Dict

@router.put("/designs/{design_id}")
async def update_design(design_id: str, request: UpdateDesignRequest):
    """
    Update a saved design with custom modifications
    """
    try:
        result = await db.designs.update_one(
            {'design_id': design_id},
            {
                '$set': {
                    'layout': request.layout,
                    'updated_at': datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Design not found")
        
        return {'message': 'Design updated successfully', 'design_id': design_id}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating design: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update design")

@router.delete("/designs/{design_id}")
async def delete_design(design_id: str):
    """
    Delete a design
    """
    try:
        result = await db.designs.delete_one({'design_id': design_id})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Design not found")
        
        return {'message': 'Design deleted successfully'}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting design: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete design")
