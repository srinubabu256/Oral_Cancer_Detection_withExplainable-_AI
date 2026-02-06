
import tensorflow as tf
from tensorflow.keras import layers, models

def build_cnn_model(input_shape=(224, 224, 3)):
    """
    Defines the Convolutional Neural Network (CNN) architecture
    for Oral Cancer Detection.
    
    This file represents the 'Step 6: Model Design' of the project.
    """
    model = models.Sequential()

    # 1. Convolutional Layer 1
    # Extracts low-level features like edges and textures
    model.add(layers.Conv2D(32, (3, 3), activation='relu', input_shape=input_shape))
    model.add(layers.MaxPooling2D((2, 2)))

    # 2. Convolutional Layer 2
    # Extracts more complex features
    model.add(layers.Conv2D(64, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))

    # 3. Convolutional Layer 3
    # Extracts high-level features
    model.add(layers.Conv2D(128, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))

    # 4. Convolutional Layer 4
    model.add(layers.Conv2D(128, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))

    # 5. Flatten Layer
    # Converts 2D feature maps to 1D vector
    model.add(layers.Flatten())

    # 6. Fully Connected Layers (Dense)
    model.add(layers.Dense(512, activation='relu'))
    model.add(layers.Dropout(0.5)) # Dropout to prevent overfitting

    # 7. Output Layer
    # Sigmoid for binary classification (Cancerous vs Non-Cancerous)
    model.add(layers.Dense(1, activation='sigmoid'))

    return model

if __name__ == "__main__":
    # Create and summarize the model
    model = build_cnn_model()
    print("Oral Cancer Detection CNN Model Architecture:")
    model.summary()
    
    # Compile the model
    model.compile(optimizer='adam',
                  loss='binary_crossentropy',
                  metrics=['accuracy'])
    
    print("\nModel compiled and ready for training.")
