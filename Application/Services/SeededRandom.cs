namespace Task6.Application.Services;

public sealed class SeededRandom
{
    private const ulong StateIncrement = 0x9E3779B97F4A7C15UL;

    private const ulong FirstMultiplier = 0xBF58476D1CE4E5B9UL;

    private const ulong SecondMultiplier = 0x94D049BB133111EBUL;

    private const int FirstShift = 30;

    private const int SecondShift = 27;

    private const int ThirdShift = 31;

    private const int DoublePrecisionShift = 11;

    private const int DoubleMantissaBits = 53;

    private const double DoubleScale = 1.0 / (1UL << DoubleMantissaBits);

    private const ulong FnvOffsetBasis = 14695981039346656037UL;

    private const ulong FnvPrime = 1099511628211UL;

    private ulong state;

    public SeededRandom(ulong seed)
    {
        state = seed;
    }

    public static ulong Mix(ulong value)
    {
        ulong mixed = value;
        mixed = (mixed ^ (mixed >> FirstShift)) * FirstMultiplier;
        mixed = (mixed ^ (mixed >> SecondShift)) * SecondMultiplier;
        return mixed ^ (mixed >> ThirdShift);
    }

    public static ulong ComputeTextHash(string text)
    {
        ulong hash = FnvOffsetBasis;
        foreach (char character in text)
        {
            hash ^= character;
            hash *= FnvPrime;
        }
        return hash;
    }

    public static ulong DeriveMovieSeed(long baseSeed, long recordIndex, string localeCode)
    {
        ulong seedPart = Mix((ulong)baseSeed);
        ulong indexPart = Mix((ulong)recordIndex + StateIncrement);
        ulong localePart = Mix(ComputeTextHash(localeCode));
        return Mix(seedPart ^ indexPart ^ localePart);
    }

    public ulong NextUnsignedLong()
    {
        state += StateIncrement;
        return Mix(state);
    }

    public double NextDouble()
    {
        return (NextUnsignedLong() >> DoublePrecisionShift) * DoubleScale;
    }

    public double NextDouble(double minimum, double maximum)
    {
        return minimum + (NextDouble() * (maximum - minimum));
    }

    public int NextInteger(int minimum, int exclusiveMaximum)
    {
        ulong range = (ulong)(exclusiveMaximum - minimum);
        return minimum + (int)(NextUnsignedLong() % range);
    }

    public bool NextBoolean(double probability)
    {
        return NextDouble() < probability;
    }

    public int NextFractionalCount(double average)
    {
        int wholePart = (int)Math.Floor(average);
        double fractionalPart = average - wholePart;
        return NextBoolean(fractionalPart) ? wholePart + 1 : wholePart;
    }

    public T PickItem<T>(T[] items)
    {
        return items[NextInteger(0, items.Length)];
    }

    public SeededRandom CreateChild(ulong salt)
    {
        return new SeededRandom(Mix(state ^ salt));
    }
}
