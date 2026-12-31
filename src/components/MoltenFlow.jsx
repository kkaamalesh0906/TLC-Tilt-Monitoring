import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const MoltenFlow = ({ isPouring, angle }) => {
  const dropletsRef = useRef([]);
  const flowRef = useRef(null);

  const curve = useMemo(() => {
    const radians = THREE.MathUtils.degToRad(angle);
    const source = new THREE.Vector3(
      0,
      1.75 * Math.cos(radians),
      1.75 * Math.sin(radians)
    );
    const target = new THREE.Vector3(0, -2.75, 2.5);
    const midpoint = new THREE.Vector3(
      0,
      THREE.MathUtils.lerp(source.y, target.y, 0.55),
      THREE.MathUtils.lerp(source.z, target.z, 0.55)
    );

    return new THREE.QuadraticBezierCurve3(source, midpoint, target);
  }, [angle]);

  const tubeGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 36, 0.11, 10, false),
    [curve]
  );

  useFrame(({ clock }) => {
    if (flowRef.current) {
      flowRef.current.visible = isPouring;
    }

    dropletsRef.current.forEach((droplet, index) => {
      if (!droplet) return;
      droplet.visible = isPouring;
      if (!isPouring) return;

      const progress = (clock.elapsedTime * 0.55 + index / dropletsRef.current.length) % 1;
      droplet.position.copy(curve.getPoint(progress));
      droplet.scale.setScalar(0.7 + Math.sin(progress * Math.PI) * 0.8);
    });
  });

  return (
    <group>
      <mesh ref={flowRef} geometry={tubeGeometry} visible={false}>
        <meshBasicMaterial color="#ff6a00" transparent opacity={0.95} toneMapped={false} />
      </mesh>
      {Array.from({ length: 14 }).map((_, index) => (
        <mesh
          key={index}
          ref={(node) => {
            dropletsRef.current[index] = node;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshBasicMaterial color="#ffb000" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};
