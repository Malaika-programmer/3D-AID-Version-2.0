import tensorflow as tf
import numpy as np
import json
from typing import Dict, List, Tuple
import logging

logger = logging.getLogger(__name__)

class ArchitecturalLayoutGenerator:
    """
    AI-powered architectural layout generator using neural networks
    to create optimal room placements based on building specifications
    """
    
    def __init__(self):
        self.model = self._build_model()
        self.room_types = ['bedroom', 'kitchen', 'bathroom', 'living_room', 'dining_room', 'garage']
        
    def _build_model(self):
        """Build a neural network for layout generation"""
        model = tf.keras.Sequential([
            tf.keras.layers.Dense(128, activation='relu', input_shape=(10,)),
            tf.keras.layers.Dropout(0.2),
            tf.keras.layers.Dense(256, activation='relu'),
            tf.keras.layers.Dropout(0.2),
            tf.keras.layers.Dense(512, activation='relu'),
            tf.keras.layers.Dense(256, activation='relu'),
            tf.keras.layers.Dense(128, activation='sigmoid')
        ])
        return model
    
    def generate_layout(self, land_size: float, floors: int, rooms: Dict[str, int]) -> Dict:
        """
        Generate architectural layout based on specifications
        
        Args:
            land_size: Land area in marlas (1 marla = ~25 sqm)
            floors: Number of floors
            rooms: Dictionary of room types and counts
        
        Returns:
            Complete layout specification with 3D coordinates
        """
        try:
            # Convert land size to square meters
            area_sqm = land_size * 25.29
            
            # Calculate total rooms
            total_rooms = sum(rooms.values())
            
            # Prepare input features for neural network
            input_features = self._prepare_features(land_size, floors, rooms)
            
            # Generate layout using neural network
            nn_output = self.model.predict(input_features, verbose=0)
            
            # Convert neural network output to architectural layout
            layout = self._create_architectural_layout(
                area_sqm, floors, rooms, nn_output[0]
            )
            
            return layout
            
        except Exception as e:
            logger.error(f"Error generating layout: {str(e)}")
            raise
    
    def _prepare_features(self, land_size: float, floors: int, rooms: Dict[str, int]) -> np.ndarray:
        """Prepare input features for neural network"""
        features = [
            land_size,
            floors,
            rooms.get('bedroom', 0),
            rooms.get('kitchen', 0),
            rooms.get('bathroom', 0),
            rooms.get('living_room', 0),
            rooms.get('dining_room', 0),
            rooms.get('garage', 0),
            sum(rooms.values()),
            land_size / max(floors, 1)
        ]
        return np.array([features], dtype=np.float32)
    
    def _create_architectural_layout(self, area_sqm: float, floors: int, 
                                    rooms: Dict[str, int], nn_output: np.ndarray) -> Dict:
        """Create detailed architectural layout from neural network output"""
        
        # Calculate dimensions
        width = np.sqrt(area_sqm)
        depth = area_sqm / width
        
        floor_height = 3.0  # meters
        total_height = floors * floor_height
        
        layout = {
            'dimensions': {
                'width': round(width, 2),
                'depth': round(depth, 2),
                'height': round(total_height, 2),
                'floor_height': floor_height
            },
            'floors': [],
            'metadata': {
                'total_area': round(area_sqm, 2),
                'num_floors': floors,
                'total_rooms': sum(rooms.values())
            }
        }
        
        # Generate floor plans
        room_list = self._expand_rooms(rooms)
        rooms_per_floor = len(room_list) // floors if floors > 0 else len(room_list)
        
        room_index = 0
        for floor_num in range(floors):
            floor_plan = self._generate_floor_plan(
                floor_num, width, depth, floor_height,
                room_list[room_index:room_index + rooms_per_floor],
                nn_output
            )
            layout['floors'].append(floor_plan)
            room_index += rooms_per_floor
        
        return layout
    
    def _expand_rooms(self, rooms: Dict[str, int]) -> List[str]:
        """Expand room dictionary to list"""
        room_list = []
        for room_type, count in rooms.items():
            for i in range(count):
                room_list.append(room_type)
        return room_list
    
    def _generate_floor_plan(self, floor_num: int, width: float, depth: float,
                            floor_height: float, rooms: List[str], nn_output: np.ndarray) -> Dict:
        """Generate individual floor plan with room placements"""
        
        floor = {
            'floor_number': floor_num,
            'level': floor_num * floor_height,
            'rooms': [],
            'walls': [],
            'doors': [],
            'windows': []
        }
        
        # Calculate grid layout
        num_rooms = len(rooms)
        if num_rooms == 0:
            return floor
        
        cols = int(np.ceil(np.sqrt(num_rooms)))
        rows = int(np.ceil(num_rooms / cols))
        
        room_width = width / cols
        room_depth = depth / rows
        
        # Place rooms using AI-influenced positioning
        for idx, room_type in enumerate(rooms):
            row = idx // cols
            col = idx % cols
            
            # Use neural network output to adjust room sizes
            size_factor = 0.8 + (nn_output[idx % len(nn_output)] * 0.4)
            
            room_data = {
                'id': f'room_{floor_num}_{idx}',
                'type': room_type,
                'name': f'{room_type.replace("_", " ").title()} {idx + 1}',
                'position': {
                    'x': round(col * room_width, 2),
                    'y': round(floor_num * floor_height, 2),
                    'z': round(row * room_depth, 2)
                },
                'dimensions': {
                    'width': round(room_width * size_factor, 2),
                    'depth': round(room_depth * size_factor, 2),
                    'height': round(floor_height, 2)
                },
                'color': self._get_room_color(room_type),
                'material': self._get_room_material(room_type)
            }
            floor['rooms'].append(room_data)
            
            # Add doors
            door = {
                'id': f'door_{floor_num}_{idx}',
                'position': {
                    'x': round(col * room_width + room_width / 2, 2),
                    'y': round(floor_num * floor_height, 2),
                    'z': round(row * room_depth, 2)
                },
                'dimensions': {'width': 1.0, 'height': 2.1}
            }
            floor['doors'].append(door)
            
            # Add windows
            if room_type != 'bathroom':
                window = {
                    'id': f'window_{floor_num}_{idx}',
                    'position': {
                        'x': round(col * room_width + room_width / 2, 2),
                        'y': round(floor_num * floor_height + 1.2, 2),
                        'z': round((row + 1) * room_depth, 2)
                    },
                    'dimensions': {'width': 1.5, 'height': 1.2}
                }
                floor['windows'].append(window)
        
        # Generate walls
        floor['walls'] = self._generate_walls(width, depth, floor_height, floor_num)
        
        return floor
    
    def _generate_walls(self, width: float, depth: float, height: float, floor_num: int) -> List[Dict]:
        """Generate perimeter walls for a floor"""
        y_pos = floor_num * height
        
        walls = [
            {
                'id': f'wall_{floor_num}_north',
                'start': {'x': 0, 'y': y_pos, 'z': 0},
                'end': {'x': width, 'y': y_pos, 'z': 0},
                'height': height
            },
            {
                'id': f'wall_{floor_num}_south',
                'start': {'x': 0, 'y': y_pos, 'z': depth},
                'end': {'x': width, 'y': y_pos, 'z': depth},
                'height': height
            },
            {
                'id': f'wall_{floor_num}_east',
                'start': {'x': width, 'y': y_pos, 'z': 0},
                'end': {'x': width, 'y': y_pos, 'z': depth},
                'height': height
            },
            {
                'id': f'wall_{floor_num}_west',
                'start': {'x': 0, 'y': y_pos, 'z': 0},
                'end': {'x': 0, 'y': y_pos, 'z': depth},
                'height': height
            }
        ]
        return walls
    
    def _get_room_color(self, room_type: str) -> str:
        """Get color for room type"""
        colors = {
            'bedroom': '#E8D5C4',
            'kitchen': '#F5E6D3',
            'bathroom': '#D4E5F5',
            'living_room': '#E5D4C4',
            'dining_room': '#F0E5D8',
            'garage': '#C4C4C4'
        }
        return colors.get(room_type, '#FFFFFF')
    
    def _get_room_material(self, room_type: str) -> str:
        """Get material type for room"""
        materials = {
            'bedroom': 'carpet',
            'kitchen': 'tile',
            'bathroom': 'tile',
            'living_room': 'hardwood',
            'dining_room': 'hardwood',
            'garage': 'concrete'
        }
        return materials.get(room_type, 'default')

# Global instance
layout_generator = ArchitecturalLayoutGenerator()
