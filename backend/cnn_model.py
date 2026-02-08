
import tensorflow as tf
from tensorflow.keras import layers, models, applications

def build_resnet_model(input_shape=(224, 224, 3), num_classes=1):
    """
    Builds the ResNet152V2 model for Oral Cancer Detection using Transfer Learning.
    
    As described in the methodology:
    - Pre-trained weights from ImageNet are loaded.
    - Base layers are frozen (trainable = False).
    - Adds Global Average Pooling and a Fully Connected layer.
    """
    # Load pre-trained ResNet152V2
    base_model = applications.ResNet152V2(
        weights='imagenet', 
        include_top=False, 
        input_shape=input_shape
    )
    
    # Freeze the base model
    base_model.trainable = False

    model = models.Sequential()
    model.add(base_model)
    model.add(layers.GlobalAveragePooling2D())
    model.add(layers.Dense(256, activation='relu')) # Adjusted dense layer size
    model.add(layers.Dropout(0.5))
    
    if num_classes == 1:
        activation = 'sigmoid'
        loss = 'binary_crossentropy'
    else:
        activation = 'softmax'
        loss = 'categorical_crossentropy'
        
    model.add(layers.Dense(num_classes, activation=activation))
    
    model.compile(optimizer='adam', loss=loss, metrics=['accuracy'])
    return model

def build_efficientnet_model(input_shape=(224, 224, 3), num_classes=1):
    """
    Builds the EfficientNetB0 model for Oral Cancer Detection.
    EfficientNet is cited in the typical workflow for high accuracy and efficiency.
    """
    # Load pre-trained EfficientNetB0
    base_model = applications.EfficientNetB0(
        weights='imagenet', 
        include_top=False, 
        input_shape=input_shape
    )
    
    # Freeze the base model
    base_model.trainable = False

    model = models.Sequential()
    model.add(base_model)
    model.add(layers.GlobalAveragePooling2D())
    model.add(layers.Dense(256, activation='relu'))
    model.add(layers.Dropout(0.5))
    
    if num_classes == 1:
        activation = 'sigmoid'
        loss = 'binary_crossentropy'
    else:
        activation = 'softmax'
        loss = 'categorical_crossentropy'

    model.add(layers.Dense(num_classes, activation=activation))
    
    model.compile(optimizer='adam', loss=loss, metrics=['accuracy'])
    return model

def build_mobilenet_model(input_shape=(224, 224, 3), num_classes=1):
    """
    Builds the MobileNet model for Oral Cancer Detection using Transfer Learning.
    
    As described in the methodology:
    - Efficient depth-wise separable convolutions.
    - Pre-trained weights from ImageNet.
    - Base layers are frozen.
    """
    # Load pre-trained MobileNet
    base_model = applications.MobileNet(
        weights='imagenet', 
        include_top=False, 
        input_shape=input_shape
    )
    
    # Freeze the base model
    base_model.trainable = False

    model = models.Sequential()
    model.add(base_model)
    model.add(layers.GlobalAveragePooling2D())
    model.add(layers.Dense(256, activation='relu'))
    model.add(layers.Dropout(0.5))
    
    if num_classes == 1:
        activation = 'sigmoid'
        loss = 'binary_crossentropy'
    else:
        activation = 'softmax'
        loss = 'categorical_crossentropy'

    model.add(layers.Dense(num_classes, activation=activation))
    
    model.compile(optimizer='adam', loss=loss, metrics=['accuracy'])
    return model

def build_cnn_model(input_shape=(224, 224, 3)):
    """
    Keeps the custom CNN model as a baseline or fallback.
    """
    model = models.Sequential()
    model.add(layers.Conv2D(32, (3, 3), activation='relu', input_shape=input_shape))
    model.add(layers.MaxPooling2D((2, 2)))
    model.add(layers.Conv2D(64, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))
    model.add(layers.Conv2D(128, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))
    model.add(layers.Flatten())
    model.add(layers.Dense(512, activation='relu'))
    model.add(layers.Dropout(0.5))
    model.add(layers.Dense(1, activation='sigmoid'))
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    return model

if __name__ == "__main__":
    print("Building ResNet152V2...")
    resnet = build_resnet_model()
    resnet.summary()
    
    print("\nBuilding MobileNet...")
    mobilenet = build_mobilenet_model()
    mobilenet.summary()

    print("\nBuilding EfficientNetB0...")
    effnet = build_efficientnet_model()
    effnet.summary()
