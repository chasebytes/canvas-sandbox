import { Vector2 } from './Vector2.js';
import { Vector3 } from './Vector3.js';
import { cloneValue, requireInstance } from './internal.js';

export class Vertex3 {
    constructor(
        position,
        {
            normal = null,
            textureCoordinate = null,
            color = null
        } = {}
    ) {
        requireInstance(
            position,
            Vector3,
            'position'
        );

        if (normal !== null) {
            requireInstance(
                normal,
                Vector3,
                'normal'
            );
        }

        if (textureCoordinate !== null) {
            requireInstance(
                textureCoordinate,
                Vector2,
                'textureCoordinate'
            );
        }

        this.position = position;
        this.normal = normal;
        this.textureCoordinate = textureCoordinate;
        this.color = color;
    }

    clone() {
        return new Vertex3(
            this.position.clone(),
            {
                normal:
                    this.normal?.clone() ??
                    null,

                textureCoordinate:
                    this.textureCoordinate?.clone() ??
                    null,

                color: cloneValue(this.color)
            }
        );
    }
}
