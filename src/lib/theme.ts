import {
  createSystem,
  defaultConfig,
  defineConfig,
  defineRecipe,
} from "@chakra-ui/react";

const buttonRecipe = defineRecipe({
  variants: {
    variant: {
      solid: {
        bg: "primary.500",
        borderRadius: "full",
        color: "white",
        _hover: {
          bg: "primary.600",
        },
      },
      outline: {
        borderColor: "gray.400",
        borderRadius: "full",
        color: "gray.400",
        _hover: {
          bg: "gray.400",
          color: "white",
        },
      },
      plain: {
        bg: "transparent",
        borderRadius: "none",
        color: "primary.500",
        textDecoration: "underline",
        _hover: {
          fontWeight: "bold",
        },
      },
    },
  },
});

const selectRecipe = defineRecipe({
  variants: {
    variant: {
      solid: {
        bg: "primary.500",
        borderRadius: "full",
        color: "white",
        _hover: {
          bg: "primary.600",
        },
      },
      outline: {
        borderColor: "gray.400",
        borderRadius: "full",
        color: "gray.400",
        _hover: {
          bg: "gray.400",
          color: "white",
        },
      },
      plain: {
        bg: "transparent",
        borderRadius: "none",
        color: "primary.500",
        textDecoration: "underline",
        _hover: {
          fontWeight: "bold",
        },
      },
    },
  },
});

const customConfig = defineConfig({
  theme: {
    recipes: {
      button: buttonRecipe,
      select: selectRecipe,
    },
    tokens: {
      colors: {
        primary: {
          50: { value: "#fdf7ef" },
          100: { value: "#FBEBD9" },
          200: { value: "#F6D4B2" },
          300: { value: "#F0B781" },
          400: { value: "#E88F4F" },
          500: { value: "#D65A22" },
          600: { value: "#BD4C1E" },
          700: { value: "#A13E1A" },
          800: { value: "#8D381F" },
          900: { value: "#722F1C" },
          950: { value: "#3D160D" },
        },
        secondary: {
          50: { value: "#DBFFFF" },
          100: { value: "#B8FFFF" },
          200: { value: "#6BFFFF" },
          300: { value: "#24FFFF" },
          400: { value: "#00D6D6" },
          500: { value: "#008C8C" },
          600: { value: "#007575" },
          700: { value: "#005757" },
          800: { value: "#003838" },
          900: { value: "#001F1F" },
          950: { value: "#000F0F" },
        },
        sun: {
          50: { value: "#fef9ec" },
          100: { value: "#fdecc8" },
          200: { value: "#fad88d" },
          300: { value: "#f8bf51" },
          400: { value: "#f6ab34" },
          500: { value: "#ef8411" },
          600: { value: "#d4610b" },
          700: { value: "#B84820" },
          800: { value: "#8f3311" },
          900: { value: "#752b12" },
          950: { value: "#431405" },
        },
        gray: {
          50: { value: "#F2F2F2" },
          100: { value: "#E6E6E6" },
          200: { value: "#CCCCCC" },
          300: { value: "#B3B3B3" },
          400: { value: "#999999" },
          500: { value: "#4D4D4D" },
          600: { value: "#333333" },
          700: { value: "#262626" },
          800: { value: "#1A1A1A" },
          900: { value: "#0D0D0D" },
          950: { value: "#000000" },
        },
        white: { value: "#FFFFFF" },
      },
      fonts: {
        heading: { value: "Inter, sans-serif" },
        body: { value: "Inter, sans-serif" },
      },
    },
  },
  globalCss: {
    ":root": {
      colorScheme: "light !important",
      
    },
     "*": {
    boxSizing: "border-box", 
  },
    html: {
      height: "100%",
      overflowX: "hidden",
    },
    body: {
      minHeight: "100dvh",
      backgroundColor: "white",
      color: "gray.500",
      fontFamily: "body",
      margin: 0,
      padding: 0,
      overflowX: "hidden",
    },
    "#__next": {
      display: "flex",
      flexDirection: "column",
      minHeight: "100dvh",
    },
    h1: {
      color: "gray.900",
      fontFamily: "heading",
    },
  },
  
});

export const system = createSystem(defaultConfig, customConfig);
