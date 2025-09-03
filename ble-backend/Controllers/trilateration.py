import sys
try:
    import numpy as np
except ImportError:
    print("Please install the 'numpy' package.")
    sys.exit(1)


def trilaterate(reference_points, rssi_values):
    if len(reference_points) < 3 or len(rssi_values) < 3 or len(reference_points) != len(rssi_values):
        return None  # Trilateration requires at least three reference points and corresponding RSSI values

    # Convert RSSI to distance (using a simplified linear model for illustration)
    distances = np.array([10 ** ((-rssi + 40) / 20) for rssi in rssi_values])

    # Build the matrix equation Ax = B
    A = np.zeros((len(reference_points) - 1, 2))
    B = np.zeros(len(reference_points) - 1)

    for i in range(1, len(reference_points)):
        A[i - 1, 0] = 2 * (reference_points[i][0] - reference_points[0][0])
        A[i - 1, 1] = 2 * (reference_points[i][1] - reference_points[0][1])
        B[i - 1] = distances[0] ** 2 - distances[i] ** 2 - \
            reference_points[0][0] ** 2 + reference_points[i][0] ** 2 - \
            reference_points[0][1] ** 2 + reference_points[i][1] ** 2

    # Solve the system of equations using least squares estimation
    try:
        result = np.linalg.lstsq(A, B, rcond=None)
        x, y = result[0]
        return x, y
    except np.linalg.LinAlgError:
        return None  # Unable to solve the system of equations


# Example usage with four reference points
# reference_points = [(451, 1101), (133, 1070), (324, 344)]
# rssi_values = [80, 31, 88]

# estimated_location = trilaterate(reference_points, rssi_values)
# print(f"Estimated Location: {estimated_location}")

if __name__ == "__main__":
    # Get command-line arguments
    script_name, *rssi_and_reference = sys.argv

    # Parse command-line arguments
    try:
        # Example: rssi_and_reference = ['-50', '-60', '-70', '0,0', '1,0', '0,1', '1,1']
        rssi_values = list(
            map(float, rssi_and_reference[:len(rssi_and_reference)//2]))
       # print(f"Rssi Values: {rssi_values}")
        reference_points = [tuple(map(int, point.split(',')))
                            for point in rssi_and_reference[len(rssi_and_reference)//2:]]
       # print(f"Reference Points: {reference_points}")
       # Example usage
        estimated_location = trilaterate(reference_points, rssi_values)
        result = f"{estimated_location[0]},{estimated_location[1]}"
        print(result)
    except (ValueError, IndexError):
        print("Invalid command-line arguments.")
        sys.exit(1)
