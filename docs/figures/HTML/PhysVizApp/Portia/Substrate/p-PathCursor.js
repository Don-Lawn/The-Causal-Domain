// p-PathCursor.js

class PathCursor
{
    constructor(root)
    {
        this.root = root;
        this.current = root;

        this.path = [];
        this.slice = {};
    }

    reset()
    {
        this.current = this.root;
        this.path = [];
        this.slice = {};
    }

    follow(step)
    {
        if (this.current == null)
            return false;

        let next = null;

        // Array navigation
        if (Array.isArray(this.current))
        {
            if (typeof step === "number")
            {
                next = this.current[step];
            }
        }

        // Object navigation
        else if (typeof this.current === "object")
        {
            next = this.current[step];
        }

        if (next === undefined)
        {
            return false;
        }

        this.path.push(step);
        this.current = next;

        this._rebuildSlice();

        return true;
    }

    followPath(steps)
    {
        for (const step of steps)
        {
            if (!this.follow(step))
                break;
        }

        return this.current;
    }

    getCurrent()
    {
        return this.current;
    }

    getPath()
    {
        return [...this.path];
    }

    getSlice()
    {
        return this.slice;
    }

    _rebuildSlice()
    {
        let result = {};
        let source = this.root;
        let target = result;

        for (let i = 0; i < this.path.length; i++)
        {
            const step = this.path[i];

            target[step] = {};

            source = source[step];
            target = target[step];
        }

        Object.assign(target, this.current);

        this.slice = result;
    }
}

export { PathCursor };