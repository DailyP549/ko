import cv2
import numpy as np
import io
import tempfile
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from sklearn.cluster import DBSCAN
from xml.etree.ElementTree import Element, SubElement, tostring

app = Flask(__name__)
CORS(app)

# ===== IMAGE RECOGNITION FUNCTIONS =====
def detect_dots(image_path):
    """Detect dots in Kolam image using blob detection"""
    img = cv2.imread(image_path)
    if img is None:
        return None, None

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    thresh = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                   cv2.THRESH_BINARY_INV, 11, 2)
    thresh = 255 - thresh

    params = cv2.SimpleBlobDetector_Params()
    params.filterByArea = True
    params.minArea = 5
    params.maxArea = 150
    params.filterByCircularity = True
    params.minCircularity = 0.6
    params.filterByConvexity = True
    params.minConvexity = 0.85
    params.filterByInertia = True
    params.minInertiaRatio = 0.1

    detector = cv2.SimpleBlobDetector_create(params)
    keypoints = detector.detect(thresh)
    return keypoints, img

def detect_contours(image_path):
    """Detect contours in Kolam image"""
    img = cv2.imread(image_path)
    if img is None:
        return None, None

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    thresh = cv2.inRange(gray, 200, 255)
    contours, _ = cv2.findContours(thresh, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)

    filtered = [c for c in contours if cv2.contourArea(c) > 50]
    return filtered, img

def analyze_principles(keypoints, contours, image_shape):
    """Analyze Kolam design principles"""
    if not keypoints:
        return {"error": "No dots detected"}

    coords = np.array([kp.pt for kp in keypoints])
    if len(coords) > 1:
        num_rows = len(set(DBSCAN(eps=10, min_samples=1).fit(coords[:,1].reshape(-1,1)).labels_))
        num_cols = len(set(DBSCAN(eps=10, min_samples=1).fit(coords[:,0].reshape(-1,1)).labels_))
    else:
        num_rows = num_cols = 1

    mid_x = image_shape[1] / 2
    left_dots = sum(1 for kp in keypoints if kp.pt[0] < mid_x)
    right_dots = sum(1 for kp in keypoints if kp.pt[0] > mid_x)
    is_symmetric = abs(left_dots - right_dots) <= max(2, len(keypoints)*0.1)

    return {
        "dot_count": len(keypoints),
        "contour_count": len(contours) if contours is not None else 0,
        "grid": {"rows": num_rows, "cols": num_cols},
        "is_symmetric": is_symmetric,
        "dots": coords.tolist(),
        "symmetry": "High symmetry detected" if is_symmetric else "Asymmetric pattern",
        "dot_grid": f"Grid: {num_rows}x{num_cols} with {len(keypoints)} dots",
        "geometric_structures": f"{len(contours) if contours else 0} geometric structures detected",
        "mathematical_properties": "Complex geometric patterns with mathematical precision",
        "cultural_significance": "Traditional Kolam pattern with cultural importance"
    }

# ===== KOLAM RECREATION FUNCTIONS =====
def recreate_kolam_svg(contours, image_shape, save_path="recreated_kolam.svg",
                       stroke_color="black", dot_color="red",
                       stroke_width=2, dot_radius=3):
    """
    Recreates a Kolam as an SVG with contours and decorative dots
    """
    height, width = image_shape[:2] if len(image_shape) == 3 else image_shape

    svg = Element('svg', xmlns="http://www.w3.org/2000/svg",
                  width=str(width), height=str(height),
                  viewBox=f"0 0 {width} {height}")

    # Draw contours
    for contour in contours:
        if len(contour) == 0:
            continue

        points = " ".join(f"{pt[0][0]},{pt[0][1]}" for pt in contour)
        SubElement(svg, 'polyline', points=points,
                   stroke=stroke_color, fill="none", stroke_width=str(stroke_width))

        # Add decorative dots for circular contours
        area = cv2.contourArea(contour)
        perimeter = cv2.arcLength(contour, True)
        if perimeter > 0:
            circularity = (4 * 3.14159 * area) / (perimeter * perimeter)
            if circularity > 0.6 and 100 < area < 5000:
                M = cv2.moments(contour)
                if M["m00"] != 0:
                    cX = int(M["m10"] / M["m00"])
                    cY = int(M["m01"] / M["m00"])
                    SubElement(svg, 'circle', cx=str(cX), cy=str(cY),
                               r=str(dot_radius), fill=dot_color)

    # Save SVG file
    with open(save_path, "wb") as f:
        f.write(tostring(svg))

    return save_path

# ===== FLASK ROUTES =====
@app.route('/api/kolam/analyze', methods=['POST'])
def analyze_image():
    """Analyze Kolam image and return design principles"""
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']
    in_memory_file = io.BytesIO()
    file.save(in_memory_file)
    data = np.frombuffer(in_memory_file.getvalue(), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)

    if img is None:
        return jsonify({'error': 'Invalid image file'}), 400

    with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as tmp:
        tmp.write(in_memory_file.getvalue())
        tmp_path = tmp.name

    dots, _ = detect_dots(tmp_path)
    contours, _ = detect_contours(tmp_path)
    principles = analyze_principles(dots, contours, img.shape)

    return jsonify(principles)

@app.route('/api/kolam/recreate', methods=['POST'])
def recreate_image_svg():
    """Recreate Kolam as SVG with customizable styling"""
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']
    in_memory_file = io.BytesIO()
    file.save(in_memory_file)
    data = np.frombuffer(in_memory_file.getvalue(), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)

    if img is None:
        return jsonify({'error': 'Invalid image file'}), 400

    with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as tmp:
        tmp.write(in_memory_file.getvalue())
        tmp_path = tmp.name

    contours, _ = detect_contours(tmp_path)

    # Customization options
    stroke_color = request.form.get('stroke_color', 'black')
    dot_color = request.form.get('dot_color', 'red')
    stroke_width = int(request.form.get('stroke_width', 2))
    dot_radius = int(request.form.get('dot_radius', 3))

    svg_path = tmp_path.replace(".png", "_kolam.svg")
    recreate_kolam_svg(contours, img.shape, save_path=svg_path,
                       stroke_color=stroke_color, dot_color=dot_color,
                       stroke_width=stroke_width, dot_radius=dot_radius)

    return send_file(svg_path, mimetype='image/svg+xml', as_attachment=False)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Kolam API is running"})

if __name__ == '__main__':
    print("🌸 Kolam Analyzer & Recreator API 🌸")
    print("Flask server running at http://127.0.0.1:5000")
    app.run(debug=True, port=5000)