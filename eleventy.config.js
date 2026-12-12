module.exports = function (eleventyConfig) {
    // Copy these files straight into the output folder without processing them.
    eleventyConfig.addPassthroughCopy("style.css");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("dog-gen.js");
    eleventyConfig.addPassthroughCopy("form.js");
    eleventyConfig.addPassthroughCopy("destination-weather.js");
    eleventyConfig.addPassthroughCopy("assets");

    // Tells GitHub Pages not to run Jekyll over the output.
    eleventyConfig.addPassthroughCopy(".nojekyll");

    return {
        // The site is served from a subfolder on GitHub Pages:
        // https://freshanemone.github.io/cse134-hw6/
        // The "url" filter prepends this to every internal link.
        pathPrefix: "/cse134-hw6/",

        dir: {
            input: ".",
            includes: "_includes",
            output: "docs",
        },
    };
};
